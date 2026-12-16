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
