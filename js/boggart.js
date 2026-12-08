/**
 * boggart.js – Zweck: generische Spielobjekte (Basisklasse Entity, Gegner, Sammelobjekt, NPC).
 * Welche Grafik gezeichnet wird, bestimmt der `key` aus den Abenteuerdaten (Asset-System).
 */
import { Assets } from './assets.js';
import { PLAYER_CONFIG as C } from './config.js';
export class Entity {
  constructor(x, y, w, h, key) { Object.assign(this, { x, y, w, h, key }); }
  draw(ctx) { Assets.draw(ctx, this.key, this.x, this.y, this.w, this.h); }
  /** AABB-Kollision (Rechteck gegen Rechteck) */
  hits(o) { return this.x < o.x + o.w && this.x + this.w > o.x && this.y < o.y + o.h && this.y + this.h > o.y; }
}
/** Gegner (Boggart), läuft zwischen minX und maxX hin und her. */
export class Boggart extends Entity {
  constructor(minX, maxX, groundY, key = 'boggart') { super(minX, groundY - 40, 40, 40, key); this.min = minX; this.max = maxX; this.vx = C.boggartSpeed; }
  update(dt) { this.x += this.vx * dt; if (this.x < this.min) this.vx = C.boggartSpeed; else if (this.x > this.max) this.vx = -C.boggartSpeed; }
}
export class Collectible extends Entity { constructor(x, y, key) { super(x, y, 34, 34, key); } }
export class Npc extends Entity { constructor(x, groundY, key) { super(x, groundY - 64, 50, 64, key); } }
