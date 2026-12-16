# Bauen und veröffentlichen

## Version

Die Versionsnummer steht nur in `package.json` und folgt Semantic Versioning. Der Build
schreibt sie als `<meta name="application-version">` in `index.html` und zeigt sie in der
Spielhilfe im Reiter Credits an („Credits · 1.0.0“). `test/browser/release-test.cjs` prüft
beides. Die Release-Kennung (`<meta name="release">`) ist davon unabhängig ein Hash über
den Inhalt.

Seit 1.0.0 gilt ein Feature-Freeze: Auf `main` kommen nur noch Fehlerbehebungen
(Patch-Versionen 1.0.x). Neue Funktionen erst nach einer bewussten Entscheidung für 1.1.0.
Jede Version bekommt einen Eintrag in [CHANGELOG.md](../CHANGELOG.md) und ein Git-Tag `v<Version>`.

## Build

```
npm ci
npm run build             # minifiziertes Release in dist/, ein game.js mit Release-Kennung
node tools/og-image.cjs   # rendert assets/og-christmas.jpg neu und überschreibt die bearbeitete Fassung
```

`dist/` enthält das vollständige Release einschließlich Service Worker (`sw.js`),
`highscores.php`, `card.html` und der versteckten Datei `.htaccess`.
Der Webserver braucht PHP für die Online-Bestenliste und Apache mit `mod_rewrite`
für den Kartenlink.

## Linkvorschau und Weihnachtskarte

Für die Linkvorschau in Messengern enthält `index.html` Open-Graph-Tags mit absoluter
Bild-URL. Der Build nimmt nur diese Tags von der Prüfung auf absolute Adressen aus.
Das Vorschaubild `assets/og-christmas.jpg` hat 1200 × 630 Pixel. Für WhatsApp sollte es
unter 300 KB bleiben.

Mit angehängtem `?card` zeigt das Spiel dasselbe Bild etwa sieben Sekunden lang als
animierte Weihnachtskarte. Wer sie antippt, hat die Münze schon eingeworfen. Danach startet
Classic oder, falls freigeschaltet, Christmas, ohne die gespeicherte Weltauswahl zu ändern.

Der Kartenlink hat eigene Vorschau-Texte. Messenger lesen nur die statischen Meta-Tags,
deshalb erzeugt der Build `card.html`: dieselbe Seite mit anderen Texten
(`cardPreview` in `tools/build.cjs`). Die erzeugte `.htaccess` liefert sie bei `?card` aus,
der Link bleibt unverändert. Nach jeder Änderung an der `.htaccess` die Startseite, `?card`
und `highscores.php` per HTTPS prüfen, denn ein Fehler darin legt das ganze Verzeichnis lahm.
Messenger speichern Vorschauen zwischen. Eine geänderte Vorschau erscheint verlässlich erst
für einen neuen Link, etwa mit angehängtem `?w=2`.

## Hochladen

1. Zuerst `highscores.php`, damit Anfragen ohne Versionsparameter die aktuelle Bestenliste abrufen.
2. Danach die übrigen Dateien aus `dist/`, einschließlich `.htaccess`.
3. Zuletzt `sw.js`. Erst damit erhalten installierte Versionen das Update.

`highscores.php` legt die Bestenliste als Datei im selben Verzeichnis an. Diese Datei gehört
nicht zum Release und darf beim Upload nie überschrieben oder gelöscht werden.

Die Eintragsbegrenzung verwendet zusätzlich die vom Server angelegte Datei
`.hoppel-rate-v1.php`. Beide Datendateien und ihre temporären Kopien beim
Upload auslassen. Der PHP-Prozess benötigt Schreibrechte im Verzeichnis.
Bei einem vorgeschalteten Proxy muss der Webserver die tatsächliche
Clientadresse in `REMOTE_ADDR` bereitstellen. Sonst teilen alle Nutzer
des Proxys ein Limit. Einzelheiten stehen in [hardening.md](hardening.md).
