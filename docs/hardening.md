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
