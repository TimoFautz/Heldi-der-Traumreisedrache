/** Vom Heldi-Editor exportiert. Speichern als js/levels/schatz.level.js */
export const schatzLevel = {
  id: "schatz",
  width: 3200,
  height: 1800,
  groundMargin: 64,
  groundColor: "#4a8f3c",
  maxHp: 5,
  spell: "water",
  mission: { type: "reach", target: "goal", goalKey: "treasure", goalLabel: "Schatz", icon: "💎", text: "Finde den versunkenen Schatz!", carry: "", speed: 360 },
  platforms: [
    { x: 0, y: 1000, w: 960, h: 736 },
    { x: 1760, y: 1000, w: 1440, h: 200 },
    { x: 2860, y: 1200, w: 340, h: 536 },
    { x: 300, y: 900, w: 128, h: 32 },
    { x: 500, y: 800, w: 128, h: 32 },
    { x: 700, y: 700, w: 128, h: 32 },
    { x: 500, y: 600, w: 128, h: 32 },
    { x: 300, y: 500, w: 128, h: 32 },
    { x: 500, y: 400, w: 128, h: 32 },
    { x: 700, y: 300, w: 320, h: 32 },
    { x: 1100, y: 260, w: 192, h: 32 },
    { x: 1000, y: 950, w: 128, h: 32 },
    { x: 1250, y: 950, w: 128, h: 32 },
    { x: 1500, y: 950, w: 128, h: 32 }
  ],
  obstacles: [],
  water: [
    { x: 960, y: 1000, w: 800, h: 736 },
    { x: 1760, y: 1200, w: 1100, h: 536 }
  ],
  playerStart: { x: 96, y: 960 },
  npcs: [],
  enemies: [
    { type: "boggart", range: 300, x: 420, y: 960 }
  ],
  hazards: [],
  items: [],
  sand: [
    { x: 200, y: 976 },
    { x: 260, y: 976 },
    { x: 340, y: 876 },
    { x: 540, y: 776 },
    { x: 740, y: 676 },
    { x: 540, y: 576 },
    { x: 340, y: 476 },
    { x: 540, y: 376 },
    { x: 780, y: 276 },
    { x: 880, y: 276 },
    { x: 980, y: 276 },
    { x: 1180, y: 236 }
  ],
  goal: { x: 2700, y: 1646 },
  checkpoints: [
    { x: 840, y: 936 },
    { x: 1860, y: 936 }
  ],
  decorations: []
};
