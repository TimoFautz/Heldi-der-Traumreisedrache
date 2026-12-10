/** Vom Heldi-Editor exportiert. Speichern als js/levels/aegypten.level.js */
export const aegyptenLevel = {
  id: "aegypten",
  width: 2400,
  height: 450,
  groundMargin: 60,
  groundColor: "#d9a441",
  maxHp: 5,
  spell: null,
  mission: { type: "reach", target: "goal", goalKey: "pyramid-gate", goalLabel: "Pyramidentor", icon: "🔺", text: "Erreiche das Tor der Pyramide!" },
  platforms: [
    { x: 420, y: 310, w: 140, h: 14 },
    { x: 800, y: 260, w: 140, h: 14 },
    { x: 1300, y: 300, w: 160, h: 14 },
    { x: 1800, y: 250, w: 140, h: 14 }
  ],
  obstacles: [
    { x: 660, y: 350, w: 60, h: 40 },
    { x: 1000, y: 330, w: 50, h: 60 },
    { x: 1560, y: 345, w: 60, h: 45 },
    { x: 1950, y: 335, w: 50, h: 55 }
  ],
  playerStart: { x: 120, y: 350 },
  npcs: [
    { key: "explorer", label: "Forscherin", x: 40, y: 326 }
  ],
  enemies: [
    { type: "boggart", range: 250, x: 760, y: 350 },
    { type: "boggart", range: 250, x: 1660, y: 350 }
  ],
  hazards: [],
  items: [],
  sand: [],
  goal: { x: 2260, y: 300 },
  checkpoints: [],
  decorations: []
};
