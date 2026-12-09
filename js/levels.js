/**
 * levels.js – Zweck: Standard-Spielfeld (generisch, kein Abenteuer-Inhalt). Ein Abenteuer kann `level.layout`
 * teilweise überschreiben (alt) ODER komplett als Editor-Leveldefinition (neu: platforms/items/npcs … in Pixeln) angeben (z. B. eigene obstacles/platforms/enemies). Missionstypen stehen in missions.js.
 */
export const DEFAULT_LAYOUT = {
  width: 2400,
  // "above" = Höhe über dem Boden (unabhängig von der Bildschirmgröße)
  platforms: [{ x: 420, above: 80, w: 140 }, { x: 800, above: 130, w: 140 }, { x: 1300, above: 90, w: 160 }, { x: 1800, above: 140, w: 140 }],
  itemSpots: [[470, 110], [850, 160], [1100, 20], [1350, 120], [1850, 170], [600, 20], [1600, 20], [2150, 20]],   // [x, Höhe über Boden]
  enemies: [[700, 1000], [1000, 1250], [1500, 1750], [2000, 2250]],                                            // Patrouille [minX, maxX]
  // Traumsand-Spots (nur genutzt, wenn das Abenteuer einen Zauber hat): [x, Höhe über Boden]
  sandSpots: Array.from({ length: 28 }, (_, i) => [250 + i * 75, [20, 20, 70][i % 3]]),   // 2/3 am Boden (läuft man automatisch ein), 1/3 erfordert einen Sprung
  obstacles: []                                                                                               // [{x, w, h}]
};

/**
 * Vereinheitlicht BEIDE Level-Formate zu einer Struktur, die Engine und Editor nutzen:
 *  - alt:  adventure.level = { mission, npc, enemies, layout:{ platforms(above), itemSpots, … } }
 *  - neu:  adventure.level = vom Editor exportierte Definition { width, height, playerStart, platforms[{x,y,w,h}], items, npcs … }
 * @returns {{width,height,groundY,start,platforms,obstacles,enemies,items,sand,npc,goal,chaser,decorations,checkpoints,legacy}}
 */
export function normalizeLevel(adv) {
  const lv = adv.level, m = lv.mission;
  if (Array.isArray(lv.platforms)) {
    const H = lv.height || 450;
    return { legacy: false, width: lv.width || 2400, height: H, groundY: H - (lv.groundMargin ?? 64), start: lv.playerStart || null,
      platforms: lv.platforms.map(p => ({ h: 32, ...p })), obstacles: lv.obstacles || [],
      enemies: (lv.enemies || []).map(e => ({ x: e.x, y: e.y, min: e.x, max: e.x + (e.range ?? 192) })),
      items: lv.items || [], sand: lv.sand || [], npc: (lv.npcs && lv.npcs[0]) || lv.npc || null, goal: lv.goal || null,
      chaser: lv.chaser || null, decorations: lv.decorations || [], checkpoints: lv.checkpoints || [] };
  }
  const L = { ...DEFAULT_LAYOUT, ...(lv.layout || {}) }, H = 450, groundY = 390;
  return { legacy: true, width: L.width, height: H, groundY, start: null,
    platforms: L.platforms.map(p => ({ x: p.x, y: groundY - p.above, w: p.w, h: 14 })),
    obstacles: L.obstacles.map(o => ({ x: o.x, y: groundY - o.h, w: o.w, h: o.h })),
    enemies: L.enemies.slice(0, lv.enemies ?? L.enemies.length).map(([a, b]) => ({ x: a, y: groundY - 40, min: a, max: b })),
    items: m.type === 'collect' ? L.itemSpots.map(([x, a]) => ({ type: m.item, x, y: groundY - a - 34 })) : [],
    sand: L.sandSpots.map(([x, a]) => ({ x, y: groundY - a - 24 })),
    npc: lv.npc ? { ...lv.npc, x: 40, y: groundY - 64 } : null, goal: null, chaser: null, decorations: [], checkpoints: [] };
}
