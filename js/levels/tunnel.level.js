/** Vom Heldi-Editor exportiert. Speichern als js/levels/tunnel.level.js */
export const tunnelLevel = {
  id: "tunnel",
  width: 2300,
  height: 450,
  groundMargin: 64,
  groundColor: "#6d5a7a",
  maxHp: 5,
  spell: "shrink",
  mission: { type: "reach", target: "goal", goalKey: "flag", goalLabel: "Ziel", icon: "🏁", text: "Finde den Weg durch den Tunnel!", carry: "", speed: 360 },
  platforms: [
    { x: 900, y: 150, w: 700, h: 208 }
  ],
  obstacles: [],
  water: [],
  playerSpawn: { x: 120, y: 346 },
  npcs: [],
  enemies: [
    { type: "boggart", range: 100, x: 1900, y: 346 }
  ],
  hazards: [],
  items: [],
  sand: [
    { x: 200, y: 362 },
    { x: 250, y: 362 },
    { x: 300, y: 362 },
    { x: 350, y: 362 },
    { x: 400, y: 362 },
    { x: 450, y: 362 },
    { x: 500, y: 362 },
    { x: 550, y: 362 }
  ],
  goal: { x: 2050, y: 296 },
  checkpoints: [
    { x: 700, y: 322 }
  ],
  decorations: []
};
