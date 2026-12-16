<?php
// The score file stays beside this script and is never part of a release.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function failScore($status) {
    http_response_code($status);
    exit('{"error":true}');
}

const GUARD = "<?php exit; ?>\n";

function validScore($row) {
    if (!is_array($row)) return false;
    $name = $row['name'] ?? null;
    $points = $row['points'] ?? null;
    $berries = $row['berries'] ?? null;
    $id = $row['id'] ?? null;
    return is_string($id) && preg_match('/^[a-f0-9]{32}$/D', $id)
        && is_string($name) && preg_match('/^[\pL\pM\pN ._-]{1,10}$/uD', $name) && trim($name) !== ''
        && is_int($points) && $points >= 1 && $points <= 9999999
        && is_int($berries) && $berries >= 0 && $berries <= intdiv($points, 10);
}

function readTable($path, $limit) {
    if (!is_file($path)) return [];
    $data = file_get_contents($path, false, null, 0, $limit + 1);
    if ($data === false || strlen($data) > $limit || substr($data, 0, strlen(GUARD)) !== GUARD) failScore(500);
    $rows = json_decode(substr($data, strlen(GUARD)), true, 6);
    if (!is_array($rows)) failScore(500);
    return $rows;
}

function writeTable($path, $rows) {
    $data = json_encode($rows);
    if ($data === false) failScore(500);
    $json = GUARD . $data;
    $temp = $path . '.tmp.php';
    if (file_put_contents($temp, $json) !== strlen($json) || !rename($temp, $path)) failScore(503);
}

// Called under the same exclusive lock as ranking. Ignore client-supplied forwarding headers.
function limitSubmissions() {
    $path = __DIR__ . '/.hoppel-rate-v1.php';
    $now = time();
    $state = readTable($path, 262144);
    if ($state && (!is_array($state['clients'] ?? null) || !is_string($state['salt'] ?? null))) failScore(503);
    $recent = [];
    foreach (($state['clients'] ?? []) as $key => $times) {
        if (!is_array($times)) continue;
        foreach ($times as $t) {
            if (is_int($t) && $t > $now - 60 && $t <= $now) $recent[$key][] = $t;
        }
    }
    $salt = $recent ? $state['salt'] : bin2hex(random_bytes(16));
    $key = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', $salt);
    $times = $recent[$key] ?? [];
    if (count($times) >= 12 || (!$times && count($recent) >= 1024)) {
        header('Retry-After: 60');
        failScore(429);
    }
    $recent[$key][] = $now;
    writeTable($path, ['salt'=>$salt, 'clients'=>$recent]);
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET' && $method !== 'POST') {
    header('Allow: GET, POST');
    failScore(405);
}
$entry = null;
if ($method === 'POST') {
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') failScore(415);
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') === 'cross-site') failScore(403);
    $body = file_get_contents('php://input', false, null, 0, 1025);
    if ($body === false || strlen($body) > 1024) failScore(413);
    $input = json_decode($body, true, 4);
    if (!validScore($input)) failScore(422);
    $id = $input['id'];
    $points = $input['points'];
    $entry = ['id'=>$id, 'name'=>trim($input['name']), 'points'=>$points, 'berries'=>$input['berries']];
}

// Keep the existing file so deployed scores survive the update.
$path = __DIR__ . '/.hoppel-scores-v2.php';
$lock = fopen(__FILE__, 'r');
if (!$lock || !flock($lock, $entry ? LOCK_EX : LOCK_SH)) failScore(503);
$rows = readTable($path, 8192);
if (count($rows) > 10 || array_values($rows) !== $rows) failScore(500);
foreach ($rows as $i => $row) {
    if (!validScore($row) || ($i && $row['points'] > $rows[$i-1]['points'])) failScore(500);
}
$rank = null;
if ($entry) {
    $index = array_search($id, array_column($rows, 'id'), true);
    if ($index !== false && ($rows[$index]['points'] !== $points || $rows[$index]['berries'] !== $entry['berries'])) failScore(409);
    if ($index === false) {
        limitSubmissions();
        $index = 0;
        while (isset($rows[$index]) && $rows[$index]['points'] >= $points) $index++;
        if ($index < 10) {
            array_splice($rows, $index, 0, [$entry]);
            $rows = array_slice($rows, 0, 10);
            writeTable($path, $rows);
        }
    }
    if ($index < 10) $rank = $index + 1;
}
fclose($lock);
foreach ($rows as $i => $item) {
    $rows[$i] = ['name'=>$item['name'], 'points'=>$item['points'], 'berries'=>$item['berries']];
}
echo json_encode(['scores'=>$rows, 'rank'=>$rank]);
