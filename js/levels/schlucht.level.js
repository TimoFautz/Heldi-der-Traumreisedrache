/** Vom Heldi-Editor exportiert. Speichern als js/levels/schlucht.level.js */
export const schluchtLevel = {
  id: "schlucht",
  width: 2200,
  height: 450,
  groundMargin: 64,
  groundColor: "#7a6a50",
  maxHp: 5,
  spell: "wind",
  mission: { type: "reach", target: "goal", goalKey: "flag", goalLabel: "Ziel", icon: "🏁", text: "Gleite über die Schlucht!", carry: "", speed: 360 },
  platforms: [
    { type: "oneWay", x: 400, y: 310, w: 96, h: 32 },
    { type: "oneWay", x: 520, y: 270, w: 96, h: 32 },
    { x: 620, y: 220, w: 200, h: 166 },
    { x: 1720, y: 220, w: 300, h: 166 }
  ],
  obstacles: [],
  water: [],
  playerSpawn: { x: 120, y: 346 },
  npcs: [],
  enemies: [],
  hazards: [
    { damage: 1, x: 820, y: 362, w: 900, h: 24 }
  ],
  items: [],
  sand: [
    { x: 200, y: 362 },
    { x: 250, y: 362 },
    { x: 300, y: 362 },
    { x: 350, y: 362 },
    { x: 400, y: 362 },
    { x: 450, y: 362 },
    { x: 500, y: 362 },
    { x: 440, y: 202 },
    { x: 560, y: 202 }
  ],
  goal: { x: 1900, y: 130 },
  checkpoints: [
    { x: 680, y: 156 }
  ],
  decorations: []
};
