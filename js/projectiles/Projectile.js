/**
 * Projectile.js – Zweck: EIN generisches Projektil für alle Typen (Verhalten kommt aus der Definition, nicht aus Unterklassen).
 * Kollisionsregeln stehen in Game.updateProjectiles(): team 'player' trifft Gegner, team 'enemy' trifft Heldi; beide enden an festen Objekten.
 */
import { Entity } from '../entities.js';
export class Projectile extends Entity {
  /** @param {object} def Definition (registry) @param {{x,y,vx,vy}} o Startposition und -geschwindigkeit */
  constructor(def, o) { super(o.x, o.y, def.w, def.h, def.key); this.def = def; this.team = def.team; this.vx = o.vx; this.vy = o.vy; this.age = 0; this.dead = false; }
  update(dt, g) {
    this.age += dt; this.vy += this.def.gravity * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.def.update) this.def.update(this, dt, g);
    if (this.age > this.def.life || this.x < -50 || this.x > g.world + 50 || this.y > g.H + 100 || this.y < -400) this.dead = true;
  }
}
