/**
 * levels.js – Zweck: liest eine Leveldefinition (Datei `js/levels/<id>.level.js`, vom Editor erzeugt) und macht daraus
 * die Struktur, die Engine und Editor nutzen. Es gibt genau EIN Level-Format:
 *   { id, width, height, groundMargin, groundColor, maxHp, spell, mission, playerStart, platforms[{x,y,w,h,oneWay?}], obstacles, hazards,
 *     water[{x,y,w,h,requires?}], npcs, enemies[{type,x,y,range}], items[{type,x,y}], sand, goal, chaser, decorations, checkpoints }
 */
export function normalizeLevel(lv) {
  const H = lv.height || 450;
  return { width: lv.width || 2400, height: H, groundY: H - (lv.groundMargin ?? 64), start: lv.playerStart || null,
    platforms: (lv.platforms || []).map(p => ({ h: 32, ...p })), obstacles: lv.obstacles || [], hazards: (lv.hazards || []).map(h => ({ damage: 1, ...h })),
    enemies: (lv.enemies || []).map(e => ({ ...e, type: e.type || 'boggart', min: e.x, max: e.x + (e.range ?? 192) })),
    water: lv.water || [], items: lv.items || [], sand: lv.sand || [], npc: (lv.npcs && lv.npcs[0]) || null, goal: lv.goal || null,
    chaser: lv.chaser || null, decorations: lv.decorations || [], checkpoints: lv.checkpoints || [] };
}
