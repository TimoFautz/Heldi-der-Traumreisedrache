# Heldi – Der Traumreisedrache
Statisches Lernspiel (HTML5, CSS3, Vanilla-JS ES6 Module, Canvas).
**Start:** über lokalen Server (ES-Module brauchen http), z. B. `python3 -m http.server` → http://localhost:8000
Gyroskop benötigt HTTPS (oder localhost) und Nutzerbestätigung (iOS).

| Datei | Aufgabe |
|---|---|
| main.js | Controller, verbindet Module |
| game.js | Game-Loop, Spawning, Kollision |
| player.js / boggart.js | Entitäten (Vererbung) |
| levels.js / learning.js | Daten bzw. Lernaufgaben |
| input.js / sensors.js | Tastatur+Touch / Gyroskop |
| ui.js / storage.js | DOM-Screens / localStorage |
Steuerung: A/D + Leertaste, mobil neigen + tippen.
