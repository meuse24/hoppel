# Hoppelpop härten

Ausgangspunkt ist Commit `7b2f39e`. Die Spielregeln, gültigen Spielstände und die Darstellung im Normalbetrieb bleiben unverändert. Alle Prüfungen verwenden lokale Daten.

| Etappe | Ziel | Nachweis |
| --- | --- | --- |
| 13 | Gültige Felder aus beschädigten Spielständen retten | Node-Tests mit alten und defekten Daten |
| 14 | Online-Rangliste gegen übermäßige Einträge und fehlerhafte Daten schützen | Lokale PHP-Kopie mit eigener Bestenliste |
| 15 | Bei Netzwerk-, Audio- und Grafikfehlern weiterspielen | Simulierte Ausfälle im Browser |
| 16 | Ressourcen bei Weltwechsel und langen Läufen freigeben | Zehn simulierte Minuten und wiederholte Grafikverluste |
| 17 | Offline-Start und Updates absichern | Lokaler Release mit fehlgeschlagenem Update |
| 18 | Prüfungen wiederholbar machen | Tests, Bildvergleich, Benchmark und Build |

## Online-Bestenliste

Der Server akzeptiert maximal 1.024 Byte pro Eintrag und zwölf neue gültige Einreichungen je Clientadresse in 60 Sekunden. Bei gemeinsamem WLAN kann das Limit mehrere Spieler betreffen. Mehr als 1.024 gleichzeitig aktive Adressen oder ein überschrittenes Limit führen zu HTTP 429. Lesen bleibt möglich. Die separate Datei enthält einen zufälligen Schlüssel, daraus abgeleitete Adress-Hashwerte und Zeitpunkte. Abgelaufene Einträge werden beim nächsten neuen gültigen Versuch entfernt. Ohne weitere Anfragen bleibt die Datei auf dem Server. Die Adresse selbst steht nicht in dieser Datei.

Bei einer bereits platzierten ID liefert der Server den vorhandenen Rang. Abweichende Punkte oder Sammelzahlen für diese ID werden zurückgewiesen. Die Rangliste behält das bisherige Format und wird bei ungültigen Zeilen nicht überschrieben. Punkte werden auf dem Gerät berechnet. Der Server kann ihre Plausibilität prüfen, aber den Lauf nicht beweisen. Das Limit schützt die Eintragsfunktion, nicht den Webserver vor Überlastung.

## Verhalten bei Ausfällen

- Beim Laden werden Tage, Abzeichen und Zähler einzeln geprüft. Ein defekter Eintrag lässt die übrigen Daten bestehen. Alte Outfit-Freischaltungen bleiben erhalten.
- Wenn der Server ungültige Zeilen liefert oder nicht erreichbar ist, zeigt das Spiel die lokale Rangliste. Ein fehlgeschlagener Eintrag behält seine ID für einen erneuten Versuch.
- Die Party kann auch ohne funktionierende Audiowiedergabe enden. Bei einem wiederhergestellten Grafikkontext zeichnen Friends und Hoppelhome ihren Inhalt neu.
- Beim Schließen von Hoppelhome wird der Zeichenpuffer freigegeben. Die Weltvorschau gibt ihr Bitmap beim Levelwechsel frei, auch wenn die Bildverarbeitung erst danach fertig wird.
- Der Service Worker greift bei einem Cache-Lesefehler auf die Netzwerkanfrage zurück. Bei fehlgeschlagener Installation bleibt der letzte vollständige Release verfügbar. Die Rangliste wird nicht im Offline-Cache gespeichert.

## Lokale Prüfung

Vorbereitung und Browserauswahl stehen in der [README](../README.md). Der PHP-Test startet einen Server auf der Loopback-Adresse in einem temporären Verzeichnis und verwendet eine Kopie des Endpunkts. Keine Prüfung benötigt Schreibzugriff auf die öffentliche Rangliste.

```sh
npm test
npm run lint
npm run test:browser
npm run test:hardening
```

Der letzte Befehl erzeugt auch den Release. Für Benchmark und Bildvergleich zusätzlich `npm start` in einem separaten Terminal ausführen.

```sh
node test/browser/bench-test.cjs
node test/browser/parity.cjs check
```

## Prüfergebnis vom 16. Dezember 2026

- 54 Node-Tests, Lint, PHP-Syntax und lokale Eintragsprüfung bestanden.
- Der Referenzlauf mit Startwert 42 erreicht 1.338 Punkte und 40 Sammelobjekte mit denselben drei Treffern. Alle fünf Benchmark-Varianten erreichen den erwarteten Endzustand.
- Alle 135 Vergleiche von Canvas, Spielzustand und Hintergrund stimmen mit der versionierten Referenz überein.
- Der Langlauf simuliert zehn Minuten und prüft Grenzen für Partikel, Streckenobjekte und Spuren. Er misst keinen vollständigen Prozessspeicher. Die Tests stellen Zeichenpuffer wieder her und prüfen auch das Freigeben verspäteter Weltvorschauen.
- Release `4aa6a38230e9` startet lokal. Die Offline-Prüfung umfasst Musik in fünf Welten, Audioteilanfragen, erfolgreiche Updates und die Rückkehr zur vorherigen Version nach einem abgebrochenen Download.
- Die Browserprüfungen liefen in Chrome unter Windows. Smart-TV ist offen.

## Freigabe 1.0.0 vom 16. Dezember 2026

- 54 Node-Tests, Lint, `npm run test:browser` und `npm run test:hardening` bestanden. Release `a6414b3f2923`.
- Physisches Gerät: Samsung Galaxy A53 (SM-A536B), Chrome 159, Querformat, per USB über DevTools gesteuert.
  Release 1.0.0 startet ohne Fehler, Münze, Start, Sprünge und Spielverlauf funktionieren,
  die Credits zeigen „Credits · 1.0.0“. Frame-Abstand im Spiel: Median 25 ms, 95. Perzentil 43 ms.
- Behoben: „Install app“ überlagerte im Querformat nach dem Münzeinwurf den Exit-Button.
  `test/browser/home.cjs` prüft jetzt, dass der Install-Button nach dem Einwurf verschwindet.
- Bildvergleich: 110 von 135 Aufnahmen identisch. Die 25 Abweichungen betreffen nur das Profil
  `phone` und treten unverändert auch auf Commit `93171b0` auf. Sie stammen also nicht aus
  dieser Freigabe. Die Referenz in `test/parity-baseline.json` ist neu zu prüfen.
