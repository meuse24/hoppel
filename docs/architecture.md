# Architektur

## Module und Startpunkte

Rollup bündelt die ES-Module über `tools/game-scripts.cjs`. Der Entwicklungsserver und `npm run dev` verwenden `src/debug.js` mit den lokalen Testfunktionen. Der Release startet in `src/main.js` und enthält diese Testfunktionen nicht. Beide Varianten laden ein einzelnes Skript.

Die Spielregeln stehen in `src/domain/`, der Spielablauf in `src/application/`. Speicher, Audio und Netzwerk liegen in `src/infrastructure/`. Eingaben und Ansichten sind auf `src/input/` und `src/presentation/` aufgeteilt. Die [Härtungsprüfungen](hardening.md) decken das Zusammenspiel dieser Module bei Ausfällen ab.

| Datei | Inhalt |
|---|---|
| `src/application/simulation.js` | Simulation in 120 Schritten pro Sekunde |
| `src/application/progress.js` | Ausstehende Speicherungen von Friends und Hoppelhome |
| `src/infrastructure/progress-store.js` | JSON-Speicher für Freunde und Dorf |
| `src/input/dialogs.js` | Dialogsteuerung und Pausieren der Simulation |
| `src/presentation/home-layout.js` | Positionen und Trefferbereiche der Startseite |
| `src/domain/reward-rules.js` | Spielregeln für Kombos, Zeitfenster, Sammelboni und freigeschaltete Outfits |
| `src/domain/random.js` | Reproduzierbarer Zufall für Tagesziele, Strecken und Benchmark |
| `src/domain/goal-rules.js` | Tagesauswahl, Fortschritt, Abzeichen und Schal-Freischaltungen |
| `src/infrastructure/journal-store.js` | Journal aus dem lokalen Speicher laden und speichern |
| `src/application/goals.js` | Lokale Uhr, Tageswechsel und Spielereignisse mit dem Journal verbinden |
| `src/infrastructure/pwa.js` | Installationsangebot, Service-Worker-Updates |
| `src/presentation/core.js` | Canvas, Himmelsebene, Layout, automatische Auflösung, Zeichenfunktionen und Grafikpuffer |
| `src/presentation/collectibles.js` | Motive, Bezeichnungen und Sammelklänge für die fünf Welten |
| `src/infrastructure/scores.js` | Bestenliste auf dem Gerät und online (`highscores.php`) |
| `src/infrastructure/settings.js` | Gespeicherte Einstellungen, Musik, Soundeffekte |
| `src/domain/level-rules.js` | Namen, Streckenlängen, Geschwindigkeit und Fortschritt |
| `src/domain/level-rewards.js` | Sterne und Punkte pro Abschnitt |
| `src/application/friends.js` | Tierkinder, Sprungverlauf, Wiedersehen und Sammlung |
| `src/application/mirror.js` | Spiegelsee, Kristalle, Landungen und Spiegelhase |
| `src/infrastructure/level-store.js` | Lokale Bestleistungen in `hoppelLevels` |
| `src/presentation/level-audio.js` | Töne zum Punkteflug und Jingles für die fünf Welten |
| `src/application/level-progress.js` | Levelübergang und zeitlicher Ablauf der Belohnung |
| `src/presentation/level-view.js` | Fortschrittsanzeige, Tore und Animationen |
| `src/application/route.js` | Startstrecke, Abschnittsmuster und zufällige Reihenfolge mit festem Startwert |
| `src/presentation/particles.js` | Sternpartikel bei Sprüngen, Landungen, Belohnungen und Treffern |
| `src/application/collisions.js` | Gelände prüfen und Kontakte in Streckenreihenfolge erkennen |
| `src/domain/damage-rules.js` | Entscheidungen über Gegnerkontakte, Herzabzug, Wolkenflug und Landung |
| `src/application/damage.js` | Schaden und Wolkenfahrt auf den Lauf anwenden, Effekte und Spielende auslösen |
| `src/infrastructure/outfit-store.js` | Outfit und Gesamtzahl der Sammelobjekte in `localStorage` lesen und speichern |
| `src/application/rewards.js` | Belohnungen auf den Lauf anwenden, Outfit auswählen, Meldungen und Effekte auslösen |
| `src/application/play.js` | Spielereignisse und Moduswechsel |
| `src/presentation/velvet.js` | Accessoires, Gegner und Plattformen für Velvet Doom |
| `src/presentation/art.js` | Figuren, Gelände, Schnee, Sterne, Blüten und die scrollende Welt |
| `src/presentation/journal-view.js` | Journal zeichnen und den Zielhinweis für den Ergebnisbildschirm formulieren |
| `src/presentation/screens.js` | Zeichenreihenfolge für HUD, Startseite, Einstellungen, Rangliste und Ergebnis |
| `src/presentation/card.js` | Weihnachtskarte: `?card` zeigt das Vorschaubild etwa sieben Sekunden animiert vor dem Spiel, im Hochformat als große quadratische Karte mit Kameraschwenk. Tippen oder Taste schließt sie und wirft gleich die Münze ein, danach startet der nächste Tipp das Spiel |
| `src/presentation/party.js` | Easter Egg: BUNNY tippen oder das m24-Schild fünfmal antippen startet eine kosmetische Party auf dem Startbildschirm |
| `src/presentation/guide.js` | Spielhilfe mit acht Reitern inklusive Weltübersicht, Credits, Tastatursteuerung und Illustrationen der aktuellen Welt |
| `src/input/input.js` | Pause, Vollbild, Umschalter, Zeiger- und Tastatureingabe |
| `src/main.js` | Browseranbindung, Hauptschleife und der `?bench`-Test |

Regeln für Änderungen:

- Neue Module über explizite Imports einbinden und zyklische Abhängigkeiten vermeiden.
- Neue Mediendateien in `assets/` ablegen und in `tools/assets.cjs` eintragen. Build und Testserver lesen dieselbe Liste.
- `tick()` merkt sich die Höhe nach der Wolkenbewegung und vor dem freien Fall.
  `resolveTerrain()` und `resolveItems()` nutzen beide diese Höhe. Die Reihenfolge
  der Objekte ist wichtig, weil Schild und Magnet sofort wirken.

Der Build kopiert die Medien aus `assets/` direkt nach `dist/` und passt die Pfade in HTML,
Skripten und Manifest an. Die Service-Worker-Vorlage liegt in `tools/sw-template.js`.
Die Online-Bestenliste verwendet `highscores.php`.

## Treffer und Wolkenfahrt

`damageRules` verwendet ausschließlich Eingabedaten und Standardfunktionen von JavaScript.
`contact()` entscheidet zuerst über den Sprung auf den Gegner, dann über laufenden Schutz,
Schild und Schaden. `resolveHazard()` in `damage.js` wendet das Ergebnis sofort an.
So kann im selben Simulationsschritt ein Schild vor einem Hindernis wirken.

`startRide()` bestimmt anhand der verbleibenden Herzen das Ziel. `advanceRide()` liefert
Position und Übergang für den nächsten Schritt. Bei `fly` läuft die Fahrt weiter,
bei `land` wird die Steuerung wieder frei und bei `end` beginnt die Ergebnisanzeige.
Der letzte Gegnerkontakt kostet das Herz sofort. Bei einer Lücke wird es erst bei
Ankunft abgezogen. `chargeHeart` unterscheidet diese Fälle.

Die Simulation übernimmt Position und Zeit. Die Darstellung liest weiterhin
`run.rescue` und `run.lostHeart`. Beim Abschied bleibt die Kamera auch auf dem
Ergebnisbildschirm stehen. Ein neuer Lauf verwirft beide Animationen.
Der [Refactoring-Plan](refactoring.md) dokumentiert die nächsten Schritte.

## Start und Offline-Modus

Der Browser lädt zuerst Schrift, Spielcode und den Hintergrund der gewählten
Welt. Das Tor folgt nach dem Hintergrund. Die Musik startet mit der ersten
Spielaktion. Die Weihnachtskarte verwendet Christmas, sobald diese Welt freigeschaltet
ist. Die gespeicherte Auswahl bleibt unverändert.

Nach dem Laden registriert die Release-Seite den Service Worker. Er sichert
zuerst die Grunddateien und die aktuelle Welt, danach die übrigen Medien
in Zweiergruppen. Alle Welten sind nach der vollständigen Installation
offline verfügbar. Sobald ein Update bereitsteht, kannst du am Titelbildschirm
**Update now** wählen. Das Spiel lädt die Seite dann neu. Bei einem
abgebrochenen Download entfernt der Service Worker den neu angelegten,
unvollständigen Cache. Die bisherige Version bleibt offline spielbar.

## Beispiel für die Trennung von Spielregeln und Browsercode

Wenn die Figur ein Sammelobjekt berührt, ruft `gameEvent()` die Funktion `collect()` auf.
Sie übergibt den aktuellen Stand an `rewardRules.collectBerry()`. Die Regeln berechnen
die nächste Kombo, Punkte und mögliche Boni ausschließlich aus den Eingabedaten.
Sie verändern den übergebenen Zustand nicht und benötigen weder DOM noch Audio oder Speicher.
Auch die Anzeige liest die Bonuswerte und Zeitfenster aus `rewardRules`.

`rewards.js` übernimmt das Ergebnis in den laufenden Spielstand und steuert Ton,
Partikel und Meldungen. In normalen Läufen speichert `outfitStore` den Fortschritt
unter den Schlüsseln `popTotal`, `popLook` und `popOutfits`. Demo und Benchmark
zählen Sammelobjekte für den Lauf, ohne dauerhaften Fortschritt zu schreiben.

Berry ist sofort verfügbar. Mint braucht 100 Sammelobjekte über beliebig viele Läufe.
Grape und Golden Bunny gibt es beim Erreichen von Level 3 und 10. Honey gibt es für
eine vollständig gerettete Familie, Sky für alle drei Herzen an einem Spiegelsee.
Alle Ziele sind unabhängig. Alte Spielstände behalten ihre bereits verdienten Farben.
Auf dem Titelbild öffnet die Outfit-Schaltfläche alle Ziele. In den Einstellungen
öffnet auch O die Auswahl. „Reset outfits“ setzt nach Bestätigung nur die Outfits
und deren Sammelzähler zurück.

## Tagesziele und Abzeichen

`goals.js` liest die lokale Uhr. `goalRules.localDay()` bildet daraus einen
Datumsschlüssel wie `20261213`. Für jeden Tag erzeugt `goalsFor()` einen eigenen
Zufallsgenerator. Dadurch bleibt die Streckenfolge unabhängig von der Zielauswahl.
Um Mitternacht beginnt die tägliche Zeit ohne Treffer neu. Die Zeit für das Abzeichen
läuft bis zum nächsten Treffer oder Laufende weiter.

`goalRules.record()` berechnet die neuen Tageswerte und Abzeichen, ohne den
übergebenen Spielstand zu verändern. `goals.js` übernimmt das Ergebnis und löst
die Belohnung beim ersten Abschluss des Tages aus. `journalStore` verwendet weiterhin
den Schlüssel `hoppelJournal`. Die Texte und Zeichenbefehle liegen in `journal-view.js`.

## Grafik und Leistung

- Himmel als CSS-Bild hinter einer transparenten Spielfläche.
- Punkte, Herzen und Bedienelemente werden zwischengespeichert und nur bei Änderungen neu gezeichnet.
- Sterne als vorbereitete Bilder. Schnee als Pfade, auf Samsung-Smart-TVs als Bitmap.
- Bis zu 60 aktive Sternpartikel. `updateParticles()` bewegt sie und sortiert abgelaufene
  Partikel im selben Durchlauf zur Wiederverwendung aus. Bei reduzierter Bewegung
  erzeugt `burst()` höchstens zwei Partikel pro Aufruf.
- Spiegelsee: Wasserverlauf und Lichtstrahlen liegen als vorgerenderter, sich wiederholender Streifen vor
  (`lakeWater()` in `mirror-view.js`), pro Bild nur zwei Kopien statt bis zu 19 halbtransparenter Flächen.
  Spiegelhase und gespiegelte Tierkinder werden nur über dem Wasser gezeichnet.
- Die Auflösung sinkt bei Überlast in Schritten bis 75 % und wird zurückgenommen, wenn es nichts bringt.
- Einstellungen: Snow (Full, Light, Off), Stars, Petals, Show FPS.

**Leistungstest:** `?bench` spielt 30 Sekunden automatisch auf fester Strecke und zeigt FPS,
schwächste Sekunde, P95, verspätete Bilder, Zeichenzeit und Weltbreite.
Desktop und TV nutzen vorberechnete Schneeflocken, Mobilgeräte zeichnen drei gebündelte Pfade.
`?bench&snow=bitmap` bzw. `?bench&snow=path` erzwingt einen Schneeweg.
