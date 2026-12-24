/**
 * spells.js – Zweck: ZAUBERREGISTER (Drachenformen, reine Daten). Ein Abenteuer verweist nur per ID darauf (`spell: 'combat'`).
 *   passiv   `effects`: wirken NUR, solange der Zauber aktiv ist (Zustand ACTIVE, siehe spellManager.js), z. B. grantAbility 'underwater' / 'glide' / 'shrink'
 *   aktiv    `active` (optional): EINE Magie-Wirkung, nutzbar nur im Zustand ACTIVE per Slingshot (Ziehen + Loslassen)
 *            (Typen: abilities/types.js – shoot, dash, airJump; neue Typen = neue Klasse + register)
 *   cost     Traumsand für die AKTIVIERUNG (Traumsand ist erneuerbar, siehe recharge.js)   duration  Dauer der Verwandlung in Millisekunden
 * Die Engine fragt nie nach Zaubernamen, nur nach Fähigkeiten (hasAbility) und ruft `ability.activate(direction, strength)`.
 */
import { EFFECTS } from './effects.js';
import { abilityRegistry } from './abilities/index.js';

export const SPELLS = {
  combat:    { id: 'combat', name: 'Kampfdrache', icon: '⚔️', cost: 50, duration: 20000, color: '#ff7043', effects: [{ type: 'grantAbility', ability: 'combat' }],
               active: { type: 'shoot', projectile: 'fireball', cooldown: 0.35 } },                                     // aktiv: Feuerball
  water:     { id: 'water', name: 'Wasserdrache', icon: '🌊', cost: 50, duration: 30000, color: '#4fc3f7', effects: [{ type: 'grantAbility', ability: 'underwater' }],   // passiv: tauchen
               active: { type: 'dash', speed: 720, duration: 0.25 } },                                                  // aktiv: Wasserschub
  wind:      { id: 'wind', name: 'Winddrache', icon: '🌪️', cost: 40, duration: 20000, color: '#b2dfdb', effects: [{ type: 'grantAbility', ability: 'glide' }],           // passiv: gleiten
               active: { type: 'airJump', power: 760 } },                                                               // aktiv: Luftsprung
  shrink:    { id: 'shrink', name: 'Schrumpfdrache', icon: '🔹', cost: 40, duration: 25000, color: '#ce93d8', effects: [{ type: 'grantAbility', ability: 'shrink' }] },   // nur passiv: klein
  grow:      { id: 'grow', name: 'Riesendrache', icon: '🔺', cost: 40, duration: 25000, color: '#ffab40', effects: [{ type: 'grantAbility', ability: 'grow' }, { type: 'jumpBoost', factor: 1.2 }] },   // nur passiv: groß
  lightning: { id: 'lightning', name: 'Blitzdrache', icon: '⚡', cost: 50, duration: 6000, color: '#ffe066', effects: [{ type: 'speedBoost', factor: 1.9 }, { type: 'grantAbility', ability: 'speedBoost' }] }   // nur passiv: Sprint
};

/** @returns {string[]} Fähigkeiten, die ein Zauber (passiv oder per Umschalten) gewährt – für Editor-Prüfungen */
export const abilitiesOf = s => !s ? [] : s.effects.filter(e => e.type === 'grantAbility').map(e => e.ability);
/** @returns {number} Sprungfaktor aus allen jumpBoost-Effekten des Zaubers (passiv oder in der aktiven Form) */
export const jumpFactorOf = s => !s ? 1 : s.effects.filter(e => e.type === 'jumpBoost').reduce((a, e) => a * e.factor, 1);

/** @returns {string|null} Fehlertext oder null, wenn die Zauberdefinition vollständig ist */
export function validateSpell(s) {
  if (!s.id || !s.name || !s.icon) return 'id, name und icon sind Pflicht';
  if (!(s.cost > 0)) return 'cost (Traumsand für die Aktivierung) muss > 0 sein';
  if (!(s.duration > 0)) return 'duration (Millisekunden) muss > 0 sein';
  if (!Array.isArray(s.effects)) return 'effects (passiv) muss eine Liste sein (darf leer sein)';
  if (s.active && !abilityRegistry.has(s.active.type)) return `active.type unbekannt (vorhanden: ${abilityRegistry.list().join(', ')})`;
  const bad = s.effects.find(e => !EFFECTS[e.type]);
  return bad ? `unbekannter Effekt "${bad.type}" (vorhanden: ${Object.keys(EFFECTS).join(', ')})` : null;
}
Object.values(SPELLS).forEach(s => { const e = validateSpell(s); if (e) console.error(`[Zauber ${s.id}] ${e}`); });
