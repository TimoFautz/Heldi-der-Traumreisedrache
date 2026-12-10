/**
 * levels.js – Zweck: liest eine Leveldefinition (Datei `js/levels/<id>.level.js`, vom Editor erzeugt) und macht daraus
 * die Struktur, die Engine und Editor nutzen. Es gibt genau EIN Level-Format:
 *   { id, width, height, groundMargin, groundColor, spell, mission, playerStart, platforms[{x,y,w,h}], obstacles, npcs,
 *     enemies[{x,y,range}], items[{type,x,y}], sand, goal, chaser, decorations, checkpoints }
 * @returns {{width,height,groundY,start,platforms,obstacles,enemies,items,sand,npc,goal,chaser,decorations,checkpoints}}
 */
export function normalizeLevel(lv) {
  const H = lv.height || 450;
  return { width: lv.width || 2400, height: H, groundY: H - (lv.groundMargin ?? 64), start: lv.playerStart || null,
    platforms: (lv.platforms || []).map(p => ({ h: 32, ...p })), obstacles: lv.obstacles || [],
    enemies: (lv.enemies || []).map(e => ({ x: e.x, y: e.y, min: e.x, max: e.x + (e.range ?? 192) })),
    items: lv.items || [], sand: lv.sand || [], npc: (lv.npcs && lv.npcs[0]) || null, goal: lv.goal || null,
    chaser: lv.chaser || null, decorations: lv.decorations || [], checkpoints: lv.checkpoints || [] };
}
