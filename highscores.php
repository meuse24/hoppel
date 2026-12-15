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

$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET' && $method !== 'POST') {
    header('Allow: GET, POST');
    failScore(405);
}
$entry = null;
if ($method === 'POST') {
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') failScore(415);
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') === 'cross-site') failScore(403);
    $input = json_decode(file_get_contents('php://input', false, null, 0, 1025), true);
    $name = $input['name'] ?? null;
    $points = $input['points'] ?? null;
    $berries = $input['berries'] ?? null;
    $id = $input['id'] ?? null;
    if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/D', $id)
        || !is_string($name) || !preg_match('/^[\pL\pM\pN ._-]{1,10}$/uD', $name) || trim($name) === ''
        || !is_int($points) || $points < 1 || $points > 9999999
        || !is_int($berries) || $berries < 0 || $berries > intdiv($points, 10)) failScore(422);
    $entry = ['id'=>$id, 'name'=>trim($name), 'points'=>$points, 'berries'=>$berries];
}

// Keep the existing file so deployed scores survive the update.
$path = __DIR__ . '/.hoppel-scores-v2.php';
$guard = "<?php exit; ?>\n";
$lock = fopen(__FILE__, 'r');
if (!$lock || !flock($lock, $entry ? LOCK_EX : LOCK_SH)) failScore(503);
$rows = [];
if (is_file($path)) {
    $data = file_get_contents($path);
    if (substr($data, 0, strlen($guard)) !== $guard) failScore(500);
    $rows = json_decode(substr($data, strlen($guard)), true);
    if (!is_array($rows)) failScore(500);
}
$rank = null;
if ($entry) {
    $index = array_search($id, array_column($rows, 'id'), true);
    if ($index === false) {
        $index = 0;
        while (isset($rows[$index]) && $rows[$index]['points'] >= $points) $index++;
        if ($index < 10) {
            array_splice($rows, $index, 0, [$entry]);
            $rows = array_slice($rows, 0, 10);
            $json = $guard . json_encode($rows);
            $temp = $path . '.tmp.php';
            if (file_put_contents($temp, $json) !== strlen($json) || !rename($temp, $path)) failScore(503);
        }
    }
    if ($index < 10) $rank = $index + 1;
}
fclose($lock);
foreach ($rows as &$row) unset($row['id']);
echo json_encode(['scores'=>$rows, 'rank'=>$rank]);
