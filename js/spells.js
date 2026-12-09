/**
 * spells.js – Zweck: ZAUBERREGISTER (rein Daten). Ein Abenteuer verweist nur per ID darauf (`spell: 'lightning'`).
 * Neuer Zauber = neuer Eintrag hier (Name, Icon, Kosten in Traumsand, Dauer in s, Farbe, Effekte aus effects.js).
 * Keine Änderung an Engine, SceneManager, HUD, Input oder Levelsystem nötig.
 */
import { EFFECTS } from './effects.js';

export const SPELLS = {
  lightning: { id: 'lightning', name: 'Blitzdrache', icon: '⚡', cost: 50, duration: 4, color: '#ffe066',
               effects: [{ type: 'speedBoost', factor: 1.9 }] },
  water:     { id: 'water', name: 'Wasserdrache', icon: '🌊', cost: 50, duration: 5, color: '#4fc3f7',
               effects: [{ type: 'jumpBoost', factor: 1.3 }, { type: 'slowEnemies', factor: 0.5 }] },
  wind:      { id: 'wind', name: 'Winddrache', icon: '🌪️', cost: 40, duration: 5, color: '#b2dfdb',
               effects: [{ type: 'speedBoost', factor: 1.35 }, { type: 'lowGravity', factor: 0.6 }] }
};

/** @returns {string|null} Fehlertext oder null, wenn die Zauberdefinition vollständig ist */
export function validateSpell(s) {
  if (!s.id || !s.name || !s.icon) return 'id, name und icon sind Pflicht';
  if (!(s.cost > 0) || !(s.duration > 0)) return 'cost und duration müssen > 0 sein';
  if (!Array.isArray(s.effects) || !s.effects.length) return 'effects fehlt';
  const bad = s.effects.find(e => !EFFECTS[e.type]);
  return bad ? `unbekannter Effekt "${bad.type}" (vorhanden: ${Object.keys(EFFECTS).join(', ')})` : null;
}
Object.values(SPELLS).forEach(s => { const e = validateSpell(s); if (e) console.error(`[Zauber ${s.id}] ${e}`); });
