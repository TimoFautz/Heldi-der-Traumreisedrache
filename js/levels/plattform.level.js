/** Vom Heldi-Editor exportiert. Speichern als js/levels/plattform.level.js */
export const plattformLevel = {
  id: "plattform",
  width: 3000,
  height: 450,
  groundMargin: 64,
  groundColor: "#5d9c3a",
  maxHp: 5,
  spell: "grow",
  mission: { type: "reach", target: "goal", goalKey: "flag", goalLabel: "Ziel", icon: "🏁", text: "Erreiche die Fahne!", carry: "", speed: 360 },
  platforms: [
    { x: 100, y: 200, w: 40, h: 186 },
    { x: 460, y: 200, w: 40, h: 186 },
    { x: 140, y: 224, w: 100, h: 32 },
    { x: 360, y: 224, w: 100, h: 32 },
    { type: "pushable", requires: "grow", pushHeight: 140, x: 240, y: 224, w: 120, h: 32 },
    { type: "breakable", breakDelay: 1, respawnTime: 4, x: 620, y: 300, w: 96, h: 32 },
    { type: "breakable", breakDelay: 1, respawnTime: 4, x: 760, y: 300, w: 96, h: 32 },
    { type: "breakable", breakDelay: 1, respawnTime: 4, x: 900, y: 300, w: 96, h: 32 },
    { type: "oneWay", x: 1040, y: 290, w: 128, h: 32 },
    { type: "moving", speed: 90, path: [{ x: 1180, y: 300 }, { x: 1540, y: 300 }], x: 1180, y: 300, w: 110, h: 32 },
    { type: "auto", speed: 70, axis: "y", distance: 140, x: 1780, y: 190, w: 96, h: 32 },
    { x: 1900, y: 190, w: 200, h: 32 }
  ],
  obstacles: [],
  water: [],
  playerSpawn: { x: 200, y: 346 },
  npcs: [],
  enemies: [],
  hazards: [
    { damage: 1, x: 600, y: 362, w: 400, h: 24 },
    { damage: 1, x: 1170, y: 362, w: 500, h: 24 }
  ],
  items: [],
  sand: [
    { x: 160, y: 362 },
    { x: 200, y: 362 },
    { x: 240, y: 362 },
    { x: 280, y: 362 },
    { x: 320, y: 362 },
    { x: 360, y: 362 },
    { x: 400, y: 362 },
    { x: 430, y: 362 }
  ],
  goal: { x: 2000, y: 100 },
  checkpoints: [
    { x: 1720, y: 322 }
  ],
  decorations: []
};
