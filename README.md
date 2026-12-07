# Heldi – Der Traumreisedrache
Statisch: HTML5, CSS3, Vanilla-JS (ES-Module), Canvas. Start: `python3 -m http.server` → http://localhost:8000 (`?debug` = Live-Physikpanel).

## Architektur (Mini-Engine)
`sceneManager.js` hält immer nur EINE Szene im DOM. `story.js` beschreibt die Szenenfolge als Daten, `main.js` spielt sie nacheinander ab.
Szenen (`js/scenes/`): MainMenu, Dialogue, Cutscene, Platformer, Question, Reward – jede wird komplett beendet, bevor die nächste entsteht.

## Eigene Assets
- Bilder in `assets/images/`: heldi, jonah, boggart, cheese, merchant (.png), room.png (Kinderzimmer), menu-bg.png, logo.png, bg-1..5.png. Fehlt eine Datei → Platzhalter (`js/assets.js`).
- Videos: in `js/story.js` bei CUTSCENES `media: 'assets/video/flug-1.mp4'`.
- Vertonung: `audio: 'assets/audio/x.mp3'` in den Dialogzeilen (`story.js`).
- Physik: alles in `js/config.js`.
