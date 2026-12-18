/**
 * spells.js – Zweck: ZAUBERREGISTER (Drachenformen, reine Daten). Ein Abenteuer verweist nur per ID darauf (`spell: 'combat'`).
 *   passiv   `effects`: gelten dauerhaft, solange das Level diese Form hat (z. B. grantAbility 'underwater' / 'glide')
 *   aktiv    `active`: EINE Magie-Wirkung, ausgelöst über die einheitliche Eingabe halten → ziehen → loslassen
 *            (Typen: abilities/types.js – shoot, dash, airJump, toggle, buff; neue Typen = neue Klasse + register)
 *   cost     Traumsand pro Nutzung der aktiven Wirkung (Traumsand ist erneuerbar, siehe recharge.js)
 * Die Engine fragt nie nach Zaubernamen, nur nach Fähigkeiten (hasAbility) und ruft `ability.activate(direction, strength)`.
 */
import { EFFECTS } from './effects.js';
import { abilityRegistry } from './abilities/index.js';

export const SPELLS = {
  combat:    { id: 'combat', name: 'Kampfdrache', icon: '⚔️', cost: 5, color: '#ff7043', effects: [{ type: 'grantAbility', ability: 'combat' }],
               active: { type: 'shoot', projectile: 'fireball', cooldown: 0.35 } },                                    // Feuerball
  water:     { id: 'water', name: 'Wasserdrache', icon: '🌊', cost: 15, color: '#4fc3f7', effects: [{ type: 'grantAbility', ability: 'underwater' }],   // passiv: unter Wasser atmen
               active: { type: 'dash', speed: 720, duration: 0.25 } },                                                 // aktiv: Wasserschub
  wind:      { id: 'wind', name: 'Winddrache', icon: '🌪️', cost: 10, color: '#b2dfdb', effects: [{ type: 'grantAbility', ability: 'glide' }],          // passiv: gleiten
               active: { type: 'airJump', power: 760 } },                                                              // aktiv: Luftsprung
  shrink:    { id: 'shrink', name: 'Schrumpfdrache', icon: '🔹', cost: 10, color: '#ce93d8', effects: [],
               active: { type: 'toggle', ability: 'shrink', formName: 'klein' } },                                    // normal ⇄ klein
  grow:      { id: 'grow', name: 'Riesendrache', icon: '🔺', cost: 10, color: '#ffab40', effects: [],
               active: { type: 'toggle', ability: 'grow', formName: 'groß', effects: [{ type: 'jumpBoost', factor: 1.2 }] } },   // normal ⇄ groß
  lightning: { id: 'lightning', name: 'Blitzdrache', icon: '⚡', cost: 20, color: '#ffe066', effects: [],
               active: { type: 'buff', duration: 4, effects: [{ type: 'speedBoost', factor: 1.9 }, { type: 'grantAbility', ability: 'speedBoost' }] } }   // Sprint
};

/** @returns {string[]} Fähigkeiten, die ein Zauber (passiv oder per Umschalten) gewährt – für Editor-Prüfungen */
export const abilitiesOf = s => !s ? [] : [...s.effects.filter(e => e.type === 'grantAbility').map(e => e.ability), ...(s.active && s.active.type === 'toggle' ? [s.active.ability] : []),
  ...((s.active && s.active.effects) || []).filter(e => e.type === 'grantAbility').map(e => e.ability)];
/** @returns {number} Sprungfaktor aus allen jumpBoost-Effekten des Zaubers (passiv oder in der aktiven Form) */
export const jumpFactorOf = s => !s ? 1 : [...s.effects, ...((s.active && s.active.effects) || [])].filter(e => e.type === 'jumpBoost').reduce((a, e) => a * e.factor, 1);

/** @returns {string|null} Fehlertext oder null, wenn die Zauberdefinition vollständig ist */
export function validateSpell(s) {
  if (!s.id || !s.name || !s.icon) return 'id, name und icon sind Pflicht';
  if (!(s.cost >= 0)) return 'cost (Traumsand pro Nutzung) muss >= 0 sein';
  if (!Array.isArray(s.effects)) return 'effects (passiv) muss eine Liste sein (darf leer sein)';
  if (!s.active || !abilityRegistry.has(s.active.type)) return `active.type unbekannt (vorhanden: ${abilityRegistry.list().join(', ')})`;
  const bad = [...s.effects, ...(s.active.effects || [])].find(e => !EFFECTS[e.type]);
  return bad ? `unbekannter Effekt "${bad.type}" (vorhanden: ${Object.keys(EFFECTS).join(', ')})` : null;
}
Object.values(SPELLS).forEach(s => { const e = validateSpell(s); if (e) console.error(`[Zauber ${s.id}] ${e}`); });
