# m24 Hoppelpop

Knuddeliges Endlos-Jump-&-Run mit HTML5 Canvas und Web Audio, installierbar als PWA.
Ohne Framework, ohne Laufzeitabhängigkeiten.

**[Jetzt spielen](https://meuse24.info/apps/hoppel/)** · Version 1.0.0 · [Änderungen](CHANGELOG.md)

## Voraussetzungen

- Node.js 22 ab 22.22 oder Node.js ab 24.8
- PHP-CLI für `npm run lint` und `npm run test:hardening` (bei Bedarf den Pfad in `PHP_BINARY` angeben)

## Lokal starten

```
npm ci
npm start
```

Danach <http://127.0.0.1:5217/> öffnen. Der Entwicklungsserver beendet sich nach 30 Minuten.
Über `file://` kann Chromium die Schrift blockieren. Die Offline-Funktion gibt es nur im
Release-Build auf localhost oder über HTTPS.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm start` | Entwicklungsserver für die Dateien in `src/` und `assets/` |
| `npm run build` | Minifiziertes Release mit Service Worker in `dist/` |
| `npm test` | Node-Tests für Spielregeln, Fortschritt, Speicher und Startlayout |
| `npm run test:browser` | Playwright prüft Referenzlauf, Startseite, Dialoge, Party und Hilfe |
| `npm run test:hardening` | Lokale PHP-, Fehler-, Langlauf-, Offline- und Release-Tests |
| `npm run lint` | ESLint, Stylelint, HTML-Validate und PHP-Syntaxprüfung |

Für Playwright mit `npx playwright install chromium` den Browser installieren oder die Umgebungsvariable `CHROME` auf die vorhandene Chrome-Anwendung setzen. Hinweise zum Bildvergleich stehen im [Refactoring-Protokoll](docs/refactoring.md).

## Projektaufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Einstiegsseite mit Spielfläche und Dialogen |
| `src/` | Spielcode als ES-Module, mit Rollup gebündelt |
| `assets/` | Bilder, Musik, Icons, Schrift und Schriftlizenz |
| `tools/` | Build, Entwicklungsserver, Service-Worker-Vorlage, Icon- und Vorschaubild-Erzeugung |
| `highscores.php` | Serverseitige Online-Bestenliste |
| `manifest.webmanifest` | PWA-Manifest |
| `test/` | Node-Tests, Playwright-Skripte und Referenzwerte für den Bildvergleich |
| `docs/` | Weiterführende Dokumentation |

## Dokumentation

- [Spielregeln](docs/gameplay.md): Steuerung, Welten, Level, Sterne und Sonderabschnitte
- [Architektur](docs/architecture.md): Skripte, Regeln für Änderungen, Start und Offline-Modus, Leistung
- [Refactoring-Plan und Fortschritt](docs/refactoring.md)
- [Härtung, Grenzen und Prüfungen](docs/hardening.md)
- [Bauen und veröffentlichen](docs/deployment.md): Version, Build, Linkvorschau, Upload-Reihenfolge
- [Änderungen](CHANGELOG.md): Versionen und Feature-Freeze

## Lizenzen

Der Quellcode steht unter der [MIT-Lizenz](LICENSE).
Musik, Bilder und Icons in `assets/` sind davon ausgenommen, alle Rechte vorbehalten.
Die Schrift Fredoka steht unter der SIL Open Font License.
Details: [ASSETS-LICENSE.md](ASSETS-LICENSE.md).
