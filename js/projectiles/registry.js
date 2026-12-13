/**
 * registry.js – Zweck: PROJEKTIL-REGISTER. Zauber (weapon-Effekt) und Gegner (shootProjectile) verweisen nur per Namen darauf
 * ("fireball", "slimeProjectile"). Neu: Eintrag in defs.js – oder per register('name', definition).
 */
export class ProjectileRegistry {
  constructor() { this.defs = new Map(); }
  register(type, def) { if (this.defs.has(type)) console.warn(`[Projektil] "${type}" wird überschrieben`); this.defs.set(type, { w: 24, h: 24, gravity: 0, life: 2, damage: 1, ...def, type }); return this; }
  has(type) { return this.defs.has(type); }
  get(type) { return this.defs.get(type); }
  list() { return [...this.defs.keys()]; }
}
export const projectileRegistry = new ProjectileRegistry();
