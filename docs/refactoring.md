# Refactoring von Hoppelpop

Stand 16. Dezember 2026 · Ausgangspunkt `ef9770a`

## Ziel und Umfang

Die Spielregeln sollen ohne Canvas, Audio und Browser testbar sein. Der erste Umsetzungsblock umfasst die vereinbarten Etappen 1 und 2. Den Ablauf von Rettung und Abschied behandeln wir dabei als ersten kleinen Zustandsautomaten. Jede Etappe erhält einen eigenen Commit und einen Eintrag in diesem Protokoll.

| Etappe | Ergebnis und Abnahmekriterium | Stand |
| --- | --- | --- |
| 1. Verhalten absichern | Reproduzierbare Tests für Treffer, Schild, Sprung, Lücke und letztes Herz laufen bereits auf dem Ausgangscode. Referenzlauf und Bilder sichern. | Abgeschlossen |
| 2. Schaden und Wolkenfahrt | Reine Regeln entscheiden über Kontakte, Herzabzug und Flugverlauf. Die Spielsteuerung wendet sie an. Kein doppelter Abzug, unveränderte Zeiten und Punkte. | Abgeschlossen |
| 3. Spielzustand bündeln | Position, Geschwindigkeit, Sprünge, Herzen und Schutz schrittweise in einem Spielerzustand führen. Reset und Levelwechsel prüfen. | Abgeschlossen |
| 4. Spielphasen vereinheitlichen | Spiel, Pause, Ziel, Abschied und Ergebnis mit expliziten Übergängen steuern. Demo und Neustart separat testen. | Abgeschlossen |
| 5. Darstellung und Ton | Effekte, Audio und HUD aus Spielereignissen ableiten. Simulation ohne Zeichen- und Audiofunktionen testen. | Abgeschlossen |
| 6. Module und Verzeichnisse | Abhängigkeiten über ES-Module ausdrücken. Zuerst lokale Startwege, Build, Linter, Testserver und Offline-Cache zusammen prüfen. | Abgeschlossen |
| 7. Vergleich und Leistung | Nach jeder Etappe Tests ausführen. Vor Abschluss Bildvergleich, reproduzierbaren Lauf, Benchmark und Release-Build prüfen. | Abgeschlossen |

## Verbindliches Spielverhalten

- Die Reihenfolge der Kontakte bleibt erhalten. Ein gerade aufgesammelter Schild wirkt sofort. Ein Sprung auf einen Gegner gibt 50 Punkte.
- Ein direkter Treffer kostet ein Herz, setzt die Kombo zurück und gewährt 1,3 Sekunden Schutz. Der Schild fängt einen Treffer ab und schützt 1,4 Sekunden.
- Bei einer Lücke bleiben Schild und Sammelobjekte erhalten. Das Herz zerbricht nach der Wolkenfahrt. Die Rückkehr dauert 0,95 Sekunden und gewährt 1,05 Sekunden Schutz vor dem nächsten Treffer.
- Beim letzten Herz fliegt der Hase 1,8 Sekunden aus dem Bild. Beim Gegnerkontakt fällt das Herz sofort weg, bei der Lücke am Ende. Die Ergebnisanzeige folgt genau einmal. Während des Abschieds bleiben Strecke und Überlebenszeit stehen.
- Die Simulation bleibt bei 120 Hz. Speicherschlüssel, Punktesystem, Eingaben, Darstellung und Release-Format bleiben im ersten Block unverändert.

## Fortschritt

- Vorarbeit abgeschlossen. Wolkenrettung, Herzbruch und Abschied sind in `ef9770a` gesichert.
- Etappe 1. Sieben neue Tests in `test/damage.test.cjs` führen die echte Spielschleife ohne Browser aus. Alle 31 Node-Tests und der lokale Kollisionstest bestehen vor dem Umbau. Referenzlauf mit Startwert 42 ergibt 1.338 Punkte und 40 Sammelobjekte. Treffer in Schritt 970 (Stacheln), 1170 (Bodengegner) und 1603 (Lücke).
- Etappe 1 ist in `f55bb88` gesichert. Für den Vergleich liegen lokal 135 Referenzen aus fünf Welten und drei Geräteprofilen vor. Jede Referenz umfasst Bild, Spielzustand und Hintergrund.
- Etappe 2 trennt `src/damage-rules.js` von `src/damage.js`. Die Regeln berechnen den Kontakt, die Herzanzahl und den nächsten Schritt der Wolkenfahrt. Die Spielsteuerung übernimmt das Ergebnis und löst sichtbare und hörbare Effekte aus. Die Kollisionserkennung behält ihre Reihenfolge.
- Nach dem Umbau bestehen 34 Node-Tests. Der Referenzlauf endet in denselben Schritten mit identischer Punktzahl und Sammelmenge. Kollisionen, Begleiter, Spiegelsee, Kombos und Release-Start wurden zusätzlich im Browser geprüft. Alle fünf Benchmark-Varianten erreichen den erwarteten Spielzustand. Lint und Release-Build bestehen.
- Etappe 2 ist in `c27a1b2` gesichert. Die Browserprüfungen für den Demomodus, zwölf Level, Tore, Pause und gespeicherte Fortschritte bestehen ebenfalls.
- Beim ersten Vergleich mit gebündelten Simulationsschritten stimmten 132 von 135 Referenzen überein. Abweichungen gab es bei Cherry Blossom auf dem Desktop am Startbildschirm und in der Demo. Mit der ursprünglichen Aufrufreihenfolge stimmten alle neun Referenzen dieses Profils überein. Die Ursache der vorübergehenden Abweichung ist nicht abschließend geklärt.
- Etappe 3 bündelt Bewegung, Herzen, Schutz und Sprungpuffer in `player`. `resetMotion()` behält beim Levelwechsel Herzen und Power-ups. 35 Node-Tests, zwölf Level, Kollisionen, Lint, Build und Start im Browser bestanden.
- Etappe 4 regelt Moduswechsel über `enterMode()` und unterscheidet Lauf, Rettung, Abschied und Ziel über `runPhase()`. Die erneute Demo während eines laufenden Spiels wurde korrigiert. 36 Node-Tests und Browserprüfungen für Demo, Pause, Neustart, Rangliste, Kollisionen und Levelwechsel bestanden.
- Etappe 5 trennt die Darstellung von Spiegelsee und Begleitern von der Spiellogik. Synchrones Feedback hält die Reihenfolge von Effekten und Tönen stabil. Die Tests simulieren Treffer und Abschied ohne Canvas oder Audio. 37 Node-Tests, zwölf Level, fünf Welten, Browserstart und Referenzlauf bestanden.
- Etappe 6 ordnet die Skripte als ES-Module in `src/domain/`, `src/application/`, `src/infrastructure/`, `src/input/` und `src/presentation/` ein. Die Spielsteuerung erhält Browserdienste und Effekte über `connectGame()` in `src/application/runtime.js`. Gemeinsamer Laufzustand liegt in `src/application/session.js`. Build, Linter und Testserver sind angepasst.
- Die Node-Tests laden die Module jetzt direkt statt zusammengefügter Skripte. `test/damage.test.cjs` führt `reset()` und `tick()` auf einer festen Teststrecke aus. Die Testfälle und Erwartungswerte bleiben gleich. Die Effektfolge beim letzten Treffer prüft nur noch `hit,ride,gameOver`, weil `resetParticles` aus der Vorbereitung stammt. Der Journaltest stellt nach dem Laden die Testuhr über `calendar()` ein. Alle 37 Node-Tests und Lint bestehen.
- Prüfung von Etappe 6. Der Release-Build läuft. Der Testserver liefert `game.dev.js` aus, der Release-Start über `file://` funktioniert. Offline-Cache, Aktualisierung und Fehlerfall im Service Worker bestehen. Im Browser bestehen außerdem Kollisionen, Partikel, zwölf Level, Hilfe, Karte, Easter Egg, Benchmark, Start, Demo, Kombos, Rangliste, Ziele, Begleiter, Sammelobjekte, Outfits, Strecken, Balance, Layouts, Welten, Himmel, Auflösung, Highscore-Netzwerk und Querformat. In `resolution-test.cjs` ist der Quellpfad auf `src/presentation/core.js` angepasst.
- Der Bildvergleich gegen den Stand `7b0b6f8` ergibt in allen 135 Aufnahmen dasselbe Bild, denselben Spielzustand und denselben Hintergrund. Die lokale Datei `test/parity-baseline.json` passt schon zu `7b0b6f8` nicht mehr und muss für Etappe 7 neu aufgezeichnet werden.
- `play.cjs`, `exit-test.cjs` und `render-recovery.cjs` schlagen auf `7b0b6f8` an derselben Stelle fehl wie nach dem Umbau. `play.cjs` erwartet das Mint-Outfit nach 50 statt 100 Sammelobjekten. `exit-test.cjs` wartet vergeblich auf Vollbild und Musik. `render-recovery.cjs` meldet eine geänderte Pixelstelle im Blossom-Cache. Die Tests für Gerät und Emulator (`phone`, `android`) sowie gegen die Online-Stufe (`shared-test`) liefen nicht.
- Etappe 6 ist in `cac279b` gesichert.
- Etappe 7. Der Referenzlauf mit Startwert 42 ergibt wie zu Beginn 1.338 Punkte, 40 Sammelobjekte und Treffer in Schritt 970 (Stacheln), 1170 (Bodengegner) und 1603 (Lücke). Alle fünf Benchmark-Varianten erreichen den erwarteten Endzustand. Der Release-Build besteht.
- Die Bildreferenz ist auf `cac279b` neu aufgezeichnet. Ein zweiter Lauf ergibt alle 135 Aufnahmen identisch. Die alte Referenz liegt lokal als `test/parity-baseline-ef9770a.json`.
- Die drei älteren Browsertests sind korrigiert. `play.cjs` startet mit 50 gesammelten Objekten, damit der Lauf die Mint-Schwelle von 100 erreicht. `exit-test.cjs` wartet nach dem Drehen ins Querformat, bis das Spiel das neue Format übernommen hat. Vorher zählte das Tippen noch als Hochformat. `render-recovery.cjs` startet Chrome wie der Bildvergleich mit Software-Rendering. Chrome wechselt sonst nach mehreren Pixel-Auslesungen das Rendering, und die Kantenglättung der Blütenblätter ändert sich. Alle drei Tests bestehen, `exit-test.cjs` dreimal hintereinander.
- Release `e0471439549f` (Stand `0dd68ea`) ist am 15. Dezember 2026 veröffentlicht. Geändert waren nur `card.html`, `game.js`, `index.html` und `sw.js`. Sie wurden als geprüfte `.upload`-Kopien hochgeladen und umbenannt, `sw.js` zuletzt. `highscores.php`, `.htaccess` und die Bestenliste blieben unverändert. Alle Dateien stimmen live mit `dist/` überein. Startseite, `?card` und `highscores.php` antworten, `release-test.cjs` besteht gegen die Live-Seite.

## Zweiter Block ab 8b9292a

### Etappe 8 · Startseite

Die 135 Referenzwerte für den Bildvergleich stammen aus dem unveränderten Stand 8b9292a. In home-layout.js stehen die Positionen, Touchbereiche und die Geometrie des m24-Logos. Der Layouttest deckt vier Breiten und den Exit-Button vor und nach dem Münzeinwurf ab.

### Etappe 9 · Eingaben und Dialoge

Tastatur und Zeiger rufen gemeinsame Aktionen auf. dialogs.js bündelt die offenen Dialoge und die Eingabesperre. Der Wechsel zwischen Spiel und Pause bleibt in display.js. Die Tastatur unterscheidet weiterhin zwischen Buchstaben für BUNNY und physischen Tasten für die Spielsteuerung.

### Etappe 10 · Ansichten

screens.js koordiniert die Zeichenreihenfolge. Startseite, HUD, Einstellungen, Rangliste mit Ergebnis sowie Abschied und Drehhinweis liegen in eigenen Modulen. button.js enthält den gemeinsamen Canvas-Button.

### Etappe 11 · Speicher und Schwellenwerte

Friends und Hoppelhome verwenden denselben JSON-Adapter mit den bisherigen Schlüsseln und Datenformaten. Die Werte für Schleife, Krone und Dorfherz kommen aus den Spielregeln. Das Dorf bündelt Sammelobjekte für eine Sekunde. Herzen, Bau und Farbe werden sofort gesichert. Beim Verlassen des Spielmodus, Ausblenden und Seitenwechsel werden ausstehende Änderungen gespeichert. Bei einem abrupten Prozessabbruch kann der letzte noch offene Block verloren gehen. Tests prüfen Bündelung, Pause und den erneuten Versuch nach einem Speicherfehler.

### Etappe 12 · Regressionstests

Der Bildvergleich erfasst Canvas, Hintergrund und Spielzustand für neun Zeitpunkte in fünf Welten auf drei simulierten Geräten. Die Hashwerte in `test/parity-baseline.json` stammen von Chrome 159.0.8154.59 unter Windows mit Software-Rendering. Andere Browser- oder Schriftversionen können die Pixel verändern. Bei Abweichungen zuerst beide Stände unter gleichen Bedingungen prüfen. Der Aufruf mit `record` überschreibt die Referenzdatei.

| Prüfung | Ergebnis |
| --- | --- |
| Etappen 8 bis 10 | Je 46 Node-Tests und Modulprüfung bestanden |
| Etappe 11 | 48 Node-Tests und Modulprüfung bestanden |
| Etappe 12 | 49 Node-Tests und Lint bestanden |
| Referenzlauf mit Startwert 42 | 1.338 Punkte, 40 Sammelobjekte, Treffer in Schritt 970, 1170 und 1603 |
| Browser | Touch und Tastatur, Dialoge, Bau und Neuladen, Hilfe in zwölf Fenstergrößen, Party per QWERTZ, QWERTY und fünf Berührungen bestanden |
| Bildvergleich mit 8b9292a | Alle 135 Vergleiche identisch |
| Benchmark | Alle fünf Varianten erreichten 6.367 Punkte und 85 Sammelobjekte ohne Speichereinträge |
| Release | Build `1cfa25a44454` und lokaler Start über `file://` bestanden |

Die Browserprüfungen benötigen Playwright mit installiertem Chromium oder einen Pfad zur Chrome-Anwendung in `CHROME`. Die folgenden Befehle im Projektverzeichnis ausführen.

```sh
npm test
npm run lint
npm run test:browser
npm run build
node test/browser/release-test.cjs
```

Für die folgenden zwei Prüfungen zusätzlich `npm start` in einem eigenen Terminal auf Port 5217 laufen lassen.

```sh
node test/browser/bench-test.cjs
node test/browser/parity.cjs check
```

## Nächster Schritt

Die zwölf Etappen sind lokal abgeschlossen. Offen bleiben die Prüfungen auf Gerät und Emulator sowie gegen die Online-Stufe vor der nächsten Veröffentlichung. Die öffentliche Testausgabe und das Speicherformat bleiben stabil.

Für jeden weiteren Block den Ausgangsstand sichern und die Prüfergebnisse hier ergänzen. Vor und nach Änderungen dieselbe Taktung und dieselbe Browserversion verwenden.
