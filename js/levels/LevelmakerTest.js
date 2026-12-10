/** Vom Heldi-Editor exportiert. Speichern als js/levels/LevelmakerTest.js */
export const LevelmakerTestLevel = {
  id: "LevelmakerTest",
  width: 2400,
  height: 450,
  groundMargin: 64,
  spell: "lightning",
  mission: { type: "collect", item: "cheese", itemLabel: "Käse", amount: 5, returnToNpc: true, icon: "🧀", returnText: "Gehe zurück zum Händler!" },
  platforms: [
    { x: 640, y: 256, w: 128, h: 32 },
    { x: 736, y: 256, w: 136, h: 32 }
  ],
  obstacles: [
    { x: 192, y: 344, w: 50, h: 40 },
    { x: 672, y: 216, w: 50, h: 40 },
    { x: 800, y: 216, w: 50, h: 40 }
  ],
  npcs: [
    { key: "merchant", label: "Händler", x: 32, y: 320 }
  ],
  enemies: [
    { range: 192, x: 416, y: 280 },
    { range: 192, x: 1120, y: 312 },
    { range: 298, x: 736, y: 344 }
  ],
  items: [
    { type: "cheese", x: 1920, y: 350 },
    { type: "cheese", x: 1984, y: 350 },
    { type: "cheese", x: 2048, y: 350 },
    { type: "cheese", x: 2112, y: 350 },
    { type: "cheese", x: 2176, y: 350 }
  ],
  sand: [
    { x: 736, y: 232 },
    { x: 288, y: 360 },
    { x: 1376, y: 360 },
    { x: 1472, y: 360 },
    { x: 1568, y: 360 },
    { x: 1632, y: 360 },
    { x: 1696, y: 360 },
    { x: 352, y: 360 },
    { x: 384, y: 360 },
    { x: 448, y: 360 }
  ],
  goal: { x: 2304, y: 294 },
  checkpoints: [
    { x: 96, y: 320 }
  ],
  decorations: [
    { key: "deco", x: 1024, y: 320, w: 64, h: 64 }
  ]
};
