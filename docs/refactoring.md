# Refactoring von Hoppelpop

Stand 15. Dezember 2026 · Ausgangspunkt `ef9770a`

## Ziel und Umfang

Die Spielregeln sollen ohne Canvas, Audio und Browser testbar sein. Der erste Umsetzungsblock umfasst die vereinbarten Etappen 1 und 2. Den Ablauf von Rettung und Abschied behandeln wir dabei als ersten kleinen Zustandsautomaten. Jede Etappe erhält einen eigenen Commit und einen Eintrag in diesem Protokoll.

| Etappe | Ergebnis und Abnahmekriterium | Stand |
| --- | --- | --- |
| 1. Verhalten absichern | Reproduzierbare Tests für Treffer, Schild, Sprung, Lücke und letztes Herz laufen bereits auf dem Ausgangscode. Referenzlauf und Bilder sichern. | Abgeschlossen |
| 2. Schaden und Wolkenfahrt | Reine Regeln entscheiden über Kontakte, Herzabzug und Flugverlauf. Die Spielsteuerung wendet sie an. Kein doppelter Abzug, unveränderte Zeiten und Punkte. | Abgeschlossen |
| 3. Spielzustand bündeln | Position, Geschwindigkeit, Sprünge, Herzen und Schutz schrittweise in einem Spielerzustand führen. Reset und Levelwechsel prüfen. | Abgeschlossen |
| 4. Spielphasen vereinheitlichen | Spiel, Pause, Ziel, Abschied und Ergebnis mit expliziten Übergängen steuern. Demo und Neustart separat testen. | Abgeschlossen |
| 5. Darstellung und Ton | Effekte, Audio und HUD aus Spielereignissen ableiten. Simulation ohne Zeichen- und Audiofunktionen testen. | Abgeschlossen |
| 6. Module und Verzeichnisse | Abhängigkeiten über ES-Module ausdrücken. Zuerst lokale Startwege, Build, Linter, Testserver und Offline-Cache zusammen prüfen. | Folgearbeit |
| 7. Vergleich und Leistung | Nach jeder Etappe Tests ausführen. Vor Abschluss Bildvergleich, reproduzierbaren Lauf, Benchmark und Release-Build prüfen. | Laufend |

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

## Nächster Schritt

Die Etappen 3 bis 6 folgen auf den veröffentlichten Stand `9900116`. Die öffentliche Testausgabe und das Speicherformat bleiben stabil. Dieses Dokument enthält das gemeinsame Fortschrittsprotokoll.

Für jeden weiteren Block den Ausgangsstand sichern und die Prüfergebnisse hier ergänzen. Die versionierten Tests laufen mit `npm test`. Die lokalen Playwright-Prüfungen sind in `test/README.md` beschrieben. Vor und nach Änderungen dieselbe Taktung und dieselbe Browserversion verwenden.
