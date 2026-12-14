/**
 * spells.js – Zweck: ZAUBERREGISTER (rein Daten). Ein Abenteuer verweist nur per ID darauf (`spell: 'lightning'`).
 * Neuer Zauber = neuer Eintrag hier (Name, Icon, Kosten in Traumsand, Dauer in s, Farbe, Effekte aus effects.js).
 * Keine Änderung an Engine, SceneManager, HUD, Input oder Levelsystem nötig.
 */
import { EFFECTS } from './effects.js';
import { projectileRegistry } from './projectiles/index.js';

export const SPELLS = {
  lightning: { id: 'lightning', name: 'Blitzdrache', icon: '⚡', cost: 50, duration: 4, color: '#ffe066',
               effects: [{ type: 'speedBoost', factor: 1.9 }, { type: 'grantAbility', ability: 'speedBoost' }] },
  water:     { id: 'water', name: 'Wasserdrache', icon: '🌊', cost: 50, duration: 30, color: '#4fc3f7',
               effects: [{ type: 'grantAbility', ability: 'underwater' }] },   // Heldi kann unter Wasser atmen, schwimmen, tauchen
  combat:    { id: 'combat', name: 'Kampfdrache', icon: '⚔️', cost: 50, duration: 25, color: '#ff7043',
               effects: [{ type: 'weapon', projectile: 'fireball', cooldown: 0.35 }, { type: 'grantAbility', ability: 'combat' }] },   // Feuerbälle (F / Angriffsbutton)
  wind:      { id: 'wind', name: 'Winddrache', icon: '🌪️', cost: 40, duration: 20, color: '#b2dfdb',
               effects: [{ type: 'grantAbility', ability: 'glide' }] },                       // gleiten statt fallen: Schluchten überqueren
  shrink:    { id: 'shrink', name: 'Schrumpfdrache', icon: '🔹', cost: 40, duration: 25, color: '#ce93d8',
               effects: [{ type: 'grantAbility', ability: 'shrink' }] },                      // klein: Kriechtunnel, schmale Durchgänge, geheime Wege
  grow:      { id: 'grow', name: 'Riesendrache', icon: '🔺', cost: 40, duration: 25, color: '#ffab40',
               effects: [{ type: 'grantAbility', ability: 'grow' }, { type: 'jumpBoost', factor: 1.2 }] }   // groß: höher springen, schiebbare Plattformen anheben
};

/** @returns {string[]} Fähigkeiten, die ein Zauber gewährt (für Editor-Prüfungen) */
export const abilitiesOf = s => s ? s.effects.filter(e => e.type === 'grantAbility').map(e => e.ability) : [];

/** @returns {string|null} Fehlertext oder null, wenn die Zauberdefinition vollständig ist */
export function validateSpell(s) {
  if (!s.id || !s.name || !s.icon) return 'id, name und icon sind Pflicht';
  if (!(s.cost > 0) || !(s.duration > 0)) return 'cost und duration müssen > 0 sein';
  if (!Array.isArray(s.effects) || !s.effects.length) return 'effects fehlt';
  const wp = s.effects.find(e => e.type === 'weapon' && !projectileRegistry.has(e.projectile)); if (wp) return `weapon: unbekanntes Projektil "${wp.projectile}" (${projectileRegistry.list().join(', ')})`;
  const bad = s.effects.find(e => !EFFECTS[e.type]);
  return bad ? `unbekannter Effekt "${bad.type}" (vorhanden: ${Object.keys(EFFECTS).join(', ')})` : null;
}
Object.values(SPELLS).forEach(s => { const e = validateSpell(s); if (e) console.error(`[Zauber ${s.id}] ${e}`); });
