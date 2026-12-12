/** Vom Heldi-Editor exportiert. Speichern als js/levels/paris.level.js */
export const parisLevel = {
  id: "paris",
  width: 2400,
  height: 450,
  groundMargin: 60,
  groundColor: "#4a8f3c",
  maxHp: 5,
  spell: null,
  mission: { type: "collect", item: "cheese", itemLabel: "Käse", amount: 5, returnToNpc: true, icon: "🧀", returnText: "Gehe zurück zum Händler!" },
  platforms: [
    { x: 420, y: 310, w: 140, h: 14 },
    { x: 800, y: 260, w: 140, h: 14 },
    { x: 1300, y: 300, w: 160, h: 14 },
    { x: 1800, y: 250, w: 140, h: 14 }
  ],
  obstacles: [],
  playerStart: { x: 120, y: 350 },
  npcs: [
    { key: "merchant", label: "Käsehändler", x: 40, y: 326 }
  ],
  enemies: [
    { type: "boggart", range: 300, x: 700, y: 350 },
    { type: "boggart", range: 250, x: 1000, y: 350 },
    { type: "boggart", range: 250, x: 1500, y: 350 },
    { type: "boggart", range: 250, x: 2000, y: 350 }
  ],
  hazards: [],
  items: [
    { type: "cheese", x: 470, y: 246 },
    { type: "cheese", x: 850, y: 196 },
    { type: "cheese", x: 1100, y: 336 },
    { type: "cheese", x: 1350, y: 236 },
    { type: "cheese", x: 1850, y: 186 }
  ],
  sand: [],
  checkpoints: [
    { x: 1250, y: 326 }
  ],
  decorations: []
};
