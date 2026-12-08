/**
 * levels.js – Zweck: Standard-Spielfeld und Missionstypen (generisch, kein Abenteuer-Inhalt).
 * Ein Abenteuer kann `level.layout` teilweise überschreiben. Neue Missionstypen: Eintrag in MISSIONS ergänzen.
 */
export const DEFAULT_LAYOUT = {
  width: 2400,
  // "above" = Höhe über dem Boden (unabhängig von der Bildschirmgröße)
  platforms: [{ x: 420, above: 80, w: 140 }, { x: 800, above: 130, w: 140 }, { x: 1300, above: 90, w: 160 }, { x: 1800, above: 140, w: 140 }],
  itemSpots: [[470, 110], [850, 160], [1100, 20], [1350, 120], [1850, 170], [600, 20], [1600, 20], [2150, 20]],   // [x, Höhe über Boden]
  enemies: [[700, 1000], [1000, 1250], [1500, 1750], [2000, 2250]]                                            // Patrouille [minX, maxX]
};
/** Missionstypen: done = Ziel erreicht? progress/doneText = HUD-Text, hint = Hinweis bei zu frühem Kontakt mit dem NPC. */
export const MISSIONS = {
  collect: {
    done: g => g.collected >= g.total,
    progressText: (g, lv) => `Sammle ${g.total} ${lv.itemLabel || lv.targetItem} (${g.collected}/${g.total})`,
    doneText: (g, lv) => lv.returnText || `Gehe zurück zu: ${lv.npc.label}`,
    hint: (g, lv) => `Es fehlen noch ${g.total - g.collected} ${lv.itemLabel || lv.targetItem}!`
  }
};
