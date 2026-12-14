/** Vom Heldi-Editor exportiert. Speichern als js/levels/schatten.level.js */
export const schattenLevel = {
  id: "schatten",
  width: 3000,
  height: 450,
  groundMargin: 64,
  groundColor: "#3d5a3a",
  maxHp: 5,
  recharge: [
    "sandRespawn",
    "enemySand"
  ],
  spell: "combat",
  mission: { type: "boss", target: "slenderman", text: "Besiege den Slenderman!", icon: "👤" },
  platforms: [
    { type: "oneWay", x: 1750, y: 290, w: 128, h: 32 },
    { type: "oneWay", x: 2000, y: 250, w: 128, h: 32 },
    { type: "oneWay", x: 2500, y: 290, w: 128, h: 32 }
  ],
  obstacles: [
    { x: 1650, y: 336, w: 50, h: 50 },
    { x: 2300, y: 336, w: 50, h: 50 }
  ],
  water: [],
  playerSpawn: { x: 300, y: 346 },
  npcs: [],
  enemies: [
    { type: "boggart", range: 200, canShoot: true, x: 900, y: 346 },
    { type: "slenderman", range: 192, arenaMin: 1550, arenaMax: 2850, x: 1950, y: 266 }
  ],
  hazards: [],
  items: [],
  sand: [
    { x: 420, y: 362 },
    { x: 490, y: 362 },
    { x: 560, y: 362 },
    { x: 630, y: 362 },
    { x: 700, y: 362 },
    { x: 770, y: 362 },
    { x: 840, y: 362 },
    { x: 910, y: 362 },
    { x: 980, y: 362 },
    { x: 1050, y: 362 },
    { x: 1120, y: 362 },
    { x: 1190, y: 362 },
    { x: 1260, y: 362 },
    { x: 1330, y: 362 },
    { x: 1800, y: 266 },
    { x: 2060, y: 226 },
    { x: 2540, y: 266 }
  ],
  checkpoints: [
    { x: 1500, y: 322 }
  ],
  decorations: []
};
