/**
 * boggart.js – Zweck: Spielobjekte der Welt (Basisklasse Entity + Boggart, Käse, Händler).
 * Alle Grafiken laufen über das Asset-System.
 */
import { Assets } from './assets.js';
import { PLAYER_CONFIG as C } from './config.js';
export class Entity {
  constructor(x, y, w, h, key) { Object.assign(this, { x, y, w, h, key }); }
  draw(ctx) { Assets.draw(ctx, this.key, this.x, this.y, this.w, this.h); }
  /** AABB-Kollision (Rechteck gegen Rechteck) */
  hits(o) { return this.x < o.x + o.w && this.x + this.w > o.x && this.y < o.y + o.h && this.y + this.h > o.y; }
}
/** Lustiger Kobold, der zwischen minX und maxX hin- und herläuft. */
export class Boggart extends Entity {
  constructor(minX, maxX, groundY) { super(minX, groundY - 40, 40, 40, 'boggart'); this.min = minX; this.max = maxX; this.vx = C.boggartSpeed; }
  update(dt) { this.x += this.vx * dt; if (this.x < this.min) this.vx = C.boggartSpeed; else if (this.x > this.max) this.vx = -C.boggartSpeed; }
}
export class Cheese extends Entity { constructor(x, y) { super(x, y, 34, 34, 'cheese'); } }
export class Merchant extends Entity { constructor(x, groundY) { super(x, groundY - 64, 50, 64, 'merchant'); } }
