# Heldi – Der Traumreisedrache
Statisch: HTML5, CSS3, Vanilla-JS (ES-Module), Canvas. Start über lokalen Server: `python3 -m http.server` → http://localhost:8000
(Gyroskop nur mobil, über HTTPS oder localhost.)

## Eigene Assets einsetzen
- **Grafiken:** `assets/images/` heldi.png, jonah.png, boggart.png, cheese.png, merchant.png, bg-1..5.png (fehlt eine Datei → Platzhalter). Zentral in `js/assets.js`.
- **Animationen:** in `js/scenes.js` bei der Szene `media: 'assets/video/flug-1.mp4'` setzen (Szenen `flug-<n>` / `rueck-<n>`).
- **Vertonung:** in `js/levels.js` `audio: 'assets/audio/xyz.mp3'` eintragen. Für Lippenanimation: Events `dialog:line` / `dialog:end`.

## Steuerung
Desktop: A/D, Leertaste. Mobil: Neigen = laufen, Berühren = springen; ohne Gyroskop erscheinen Fallback-Buttons.
Ziel: 5 Käse sammeln, zum Händler zurücklaufen und ihn erneut berühren.

## Physik & Debug
Alle Werte in `js/config.js` (PLAYER_CONFIG, WORLD_CONFIG). Live-Panel: `index.html?debug`. Physik läuft mit festem Zeitschritt (1/120 s) -> gleicher Sprung auf jedem Gerät.
