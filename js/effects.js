/**
 * effects.js – Zweck: Baukasten der Zaubereffekte. Ein Zauber (spells.js) listet Effekte als Daten:
 *   effects: [{ type: 'speedBoost', factor: 1.9 }, ...]
 * Ein Effekt-Handler darf (alles optional):
 *   modify(mods, params, abilities)  Multiplikatoren ändern (mods = { speed, jump, gravity, enemy, weapon }) und/oder Fähigkeiten
 *                             in das Set `abilities` eintragen (Level/Engine fragen nur Fähigkeiten ab, nie Zaubernamen)
 *   start(g, params) / update(g, dt, params) / end(g, params)   direkt auf das Game wirken
 * Die Engine führt die Handler nur aus – sie kennt weder Zauber noch deren Namen.
 * Neuer Effekt-Baustein = ein Eintrag hier; neuer Zauber = nur eine Definition in spells.js.
 */
export const EFFECTS = {
  grantAbility: { modify: (m, p, abilities) => { abilities.add(p.ability); } },   // z. B. 'underwater', 'speedBoost', 'glide', 'meltIce'
  speedBoost:  { modify: (m, p) => { m.speed *= p.factor; } },       // Heldi läuft schneller
  jumpBoost:   { modify: (m, p) => { m.jump *= p.factor; } },        // Heldi springt höher
  lowGravity:  { modify: (m, p) => { m.gravity *= p.factor; } },     // factor < 1 = schwebt länger
  /** Fernangriff: gewährt die Fähigkeit 'rangedAttack'; Heldi darf mit Taste F / Angriffsbutton das Projektil `projectile` verschießen (cooldown in s). */
  weapon: { modify: (m, p, abilities) => { abilities.add('rangedAttack'); m.weapon = { projectile: p.projectile, cooldown: p.cooldown ?? 0.4 }; } },
  slowEnemies: { modify: (m, p) => { m.enemy *= p.factor; } }        // Boggarts werden langsamer (factor < 1)
};
