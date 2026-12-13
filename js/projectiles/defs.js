/**
 * defs.js – Zweck: PROJEKTIL-DEFINITIONEN (reine Daten, hier sind auch die Schadenswerte konfigurierbar).
 * Ein Projektil beschreibt sich selbst; die Engine kennt nur diese Felder:
 *   team      'player' = trifft Gegner (nie Heldi) · 'enemy' = trifft Heldi (nie andere Gegner)
 *   speed     Fluggeschwindigkeit (px/s)           damage     Schaden pro Treffer (Gegner-/Heldi-Lebenspunkte)
 *   gravity   Fallbeschleunigung (0 = gerade)      life       Lebensdauer (s)          w,h  Größe (px)
 *   key/color/label  Grafik (Asset-System, Platzhalter)       pierce  true = fliegt durch Gegner weiter
 *   update(p, dt, g) / onHit(p, target, g)  optionale Verhaltenshaken für Spezialprojektile (z. B. Boss-Muster)
 * Neues Projektil (Eis, Sternenmagie, Bossangriff …) = ein Eintrag hier; Zauber/Gegner verweisen nur per Name darauf.
 */
export const PROJECTILES = {
  fireball:        { team: 'player', speed: 760, damage: 1, gravity: 0, life: 1.6, w: 26, h: 26, key: 'fireball', color: '#ff7043', label: '🔥' },
  slimeProjectile: { team: 'enemy', speed: 300, damage: 1, gravity: 500, life: 3, w: 24, h: 24, key: 'slime', color: '#7cb342', label: '💧' }
};
