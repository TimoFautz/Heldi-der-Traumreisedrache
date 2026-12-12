/** Vom Heldi-Editor exportiert. Speichern als js/levels/london.level.js */
export const londonLevel = {
  id: "london",
  width: 2400,
  height: 450,
  groundMargin: 60,
  groundColor: "#555b6e",
  maxHp: 5,
  spell: "lightning",
  mission: { type: "reach", target: "boggart", carry: "bell", icon: "🔔", speed: 400, text: "Fange den Boggart mit der Glocke!" },
  platforms: [
    { x: 420, y: 310, w: 140, h: 14 },
    { x: 800, y: 260, w: 140, h: 14 },
    { x: 1300, y: 300, w: 160, h: 14 },
    { x: 1800, y: 250, w: 140, h: 14 }
  ],
  obstacles: [
    { x: 640, y: 350, w: 50, h: 40 },
    { x: 1150, y: 335, w: 50, h: 55 },
    { x: 1650, y: 350, w: 60, h: 40 },
    { x: 2050, y: 340, w: 50, h: 50 }
  ],
  playerStart: { x: 120, y: 350 },
  npcs: [
    { key: "warden", label: "Aufseher", x: 40, y: 326 }
  ],
  enemies: [
    { type: "boggart", range: 250, x: 750, y: 350 },
    { type: "boggart", range: 250, x: 1250, y: 350 },
    { type: "bearwolf", range: 300, x: 1550, y: 326 }
  ],
  hazards: [],
  items: [],
  sand: [
    { x: 250, y: 346 },
    { x: 325, y: 346 },
    { x: 475, y: 346 },
    { x: 625, y: 296 },
    { x: 700, y: 346 },
    { x: 775, y: 346 },
    { x: 850, y: 296 },
    { x: 925, y: 346 },
    { x: 1000, y: 346 },
    { x: 1075, y: 296 },
    { x: 1225, y: 346 },
    { x: 1375, y: 346 },
    { x: 1450, y: 346 },
    { x: 1525, y: 296 },
    { x: 1600, y: 346 },
    { x: 1750, y: 296 },
    { x: 1825, y: 346 },
    { x: 1900, y: 346 },
    { x: 1975, y: 296 },
    { x: 2125, y: 346 },
    { x: 2200, y: 296 },
    { x: 2275, y: 346 }
  ],
  goal: { x: 2260, y: 300 },
  chaser: { x: 760, y: 350 },
  checkpoints: [
    { x: 1400, y: 326 }
  ],
  decorations: []
};
