/** Vom Heldi-Editor exportiert. Speichern als js/levels/kampf.level.js */
export const kampfLevel = {
  id: "kampf",
  width: 3600,
  height: 450,
  groundMargin: 64,
  groundColor: "#5d9c3a",
  maxHp: 5,
  spell: "combat",
  mission: { type: "reach", target: "goal", goalKey: "forest-exit", goalLabel: "Waldausgang", icon: "🏁", text: "Erreiche den Waldausgang!", carry: "", speed: 360 },
  platforms: [
    { x: 900, y: 290, w: 128, h: 32 },
    { x: 1100, y: 235, w: 128, h: 32 },
    { x: 2100, y: 290, w: 128, h: 32 },
    { x: 2600, y: 260, w: 128, h: 32 },
    { x: 3000, y: 290, w: 128, h: 32 }
  ],
  obstacles: [
    { x: 820, y: 336, w: 50, h: 50 },
    { x: 1980, y: 346, w: 50, h: 40 },
    { x: 2380, y: 336, w: 60, h: 50 },
    { x: 3240, y: 341, w: 50, h: 45 }
  ],
  water: [],
  playerSpawn: { x: 1500, y: 346 },
  npcs: [],
  enemies: [
    { type: "boggart", range: 200, canShoot: true, x: 640, y: 346 },
    { type: "boggart", range: 150, x: 1000, y: 346 },
    { type: "boggart", range: 150, canShoot: true, shootCooldown: 2000, x: 2250, y: 346 },
    { type: "bearwolf", range: 250, x: 2850, y: 322 },
    { type: "boggart", range: 120, canShoot: true, shootCooldown: 2500, x: 3300, y: 346 }
  ],
  hazards: [],
  items: [],
  sand: [
    { x: 1240, y: 362 },
    { x: 1298, y: 362 },
    { x: 1356, y: 362 },
    { x: 1414, y: 362 },
    { x: 1472, y: 362 },
    { x: 1530, y: 362 },
    { x: 1588, y: 362 },
    { x: 1646, y: 362 },
    { x: 1704, y: 362 },
    { x: 1762, y: 362 },
    { x: 1820, y: 362 },
    { x: 1878, y: 362 }
  ],
  goal: { x: 3450, y: 296 },
  checkpoints: [
    { x: 2500, y: 322 }
  ],
  decorations: []
};
