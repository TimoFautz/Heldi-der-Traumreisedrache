/**
 * levels.js – Zweck: Standard-Spielfeld (generisch, kein Abenteuer-Inhalt). Ein Abenteuer kann `level.layout`
 * teilweise überschreiben (z. B. eigene obstacles/platforms/enemies). Missionstypen stehen in missions.js.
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
