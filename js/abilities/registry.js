/**
 * registry.js – Zweck: REGISTER DER AKTIVEN MAGIE-FÄHIGKEITEN. Ein Zauber (spells.js) beschreibt seine aktive Wirkung nur als Daten:
 *   active: { type: 'shoot', projectile: 'fireball', cooldown: 0.35 }
 * Die Engine kennt weder Zaubernamen noch Wirkungen – sie ruft nur `ability.activate(direction, strength)`.
 * Neue Wirkung (Eisgeschoss, Traumplattform, Lichtstrahl, Teleport …): Klasse von Ability ableiten und in abilities/index.js registrieren.
 */
export class AbilityRegistry {
  constructor() { this.types = new Map(); }
  register(type, cls) { this.types.set(type, cls); return this; }
  has(type) { return this.types.has(type); }
  list() { return [...this.types.keys()]; }
  get(type) { return this.types.get(type); }
  /** @returns {Ability} Instanz für ein laufendes Spiel (g = Game) */
  create(cfg, g, spell) { const C = this.types.get(cfg.type); return new C(cfg, g, spell); }
}
export const abilityRegistry = new AbilityRegistry();
