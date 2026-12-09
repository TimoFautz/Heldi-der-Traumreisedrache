# Heldi – Der Traumreisedrache
Statisch: HTML5, CSS3, Vanilla-JS (ES-Module), Canvas. Start: `python3 -m http.server` → http://localhost:8000 (`?debug` = Live-Physikpanel).

## Neues Abenteuer anlegen (keine Spiellogik ändern)
1. `js/adventures/_template.js` kopieren (z. B. `rom.js`) und die 8 Abschnitte ausfüllen.
2. In `js/adventures/index.js` importieren und in `ADVENTURES` eintragen.
Die Konsole meldet Fehler/Warnungen (fehlende Felder, Lernfrage nicht aus der Geschichte ableitbar).

## Die 8 Abschnitte
introDialogue → flightDialogue (+ flight) → problemDialogue → level (Gameplay) → resolutionDialogue → question → returnFlight → goodbyeDialogue (danach Belohnung).

## Architektur
`sceneManager.js` hält immer EINE Szene. `story.js` baut aus einem Abenteuer die Szenenfolge. Generische Szenen in `js/scenes/` lesen nur Abenteuerdaten.
Missionen (`js/missions.js`): `collect` (sammeln, optional zurück zum NPC) und `reach` (Ziel/Tor/NPC/fliehenden Boggart erreichen). Neuer Typ = ein Objekt in `MISSIONS` mit validate/assets/setup/update/draw/hud – Engine und Abenteuerformat bleiben gleich. Geplant: escort, deliver, repair, find, activate.

## Level-Editor (nur Entwickler)
Hauptmenü → 🛠️ oben rechts → Passwort (`EDITOR_CONFIG.password` in `js/config.js`; reine Client-Sperre, kein echter Schutz).
Werkzeug wählen → Karte anklicken (Raster 32 px), Rechtsklick entfernt, ✋ Auswahl verschiebt, rechts Eigenschaften/Warnungen, "Level testen", "Level exportieren".
Export als `js/levels/<id>.js` speichern, in der Abenteuerdatei `import { xLevel } from '../levels/<id>.js'` und `level: xLevel`. Beispiel: `js/levels/london.js`.
Neue Objekttypen: `js/editor/objectTypes.js`; Missionsfelder/-regeln: `js/missions.js`; Zauber erscheinen automatisch aus `js/spells.js`.

## Drachenzauber (Traumsand)
`spell: 'id'` im Abenteuer (oder `null` = kein Traumsand, keine Anzeige, kein Zauber). Definitionen: `js/spells.js` (name, icon, cost, duration, color, effects);
Effekt-Bausteine: `js/effects.js`. Neuer Zauber = ein Eintrag in `SPELLS`, nichts sonst. Aktivierung: Taste R / Gerät schütteln (Fallback-Button ohne Bewegungssensor).

## Eigene Assets
Bilder `assets/images/<key>.png` (Keys stehen im Abenteuer: visuals, characters, level.targetItem, level.npc.key; plus heldi, jonah, boggart, room, menu-bg, logo). Fehlt eine Datei → Platzhalter.
Videos: `flight: { media: 'assets/video/x.mp4' }`. Vertonung: `say('Heldi','…',{audio:'assets/audio/x.mp3'})`. Physik: `js/config.js`.
