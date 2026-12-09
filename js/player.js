/**
 * player.js – Zweck: Heldi. Physik nutzt ausschließlich PLAYER_CONFIG, den festen Zeitschritt dt und
 * die Multiplikatoren `mods` (speed/jump/gravity; Zauber setzen sie, Standard = 1).
 */
import { Assets } from './assets.js';
import { PLAYER_CONFIG as C } from './config.js';
const NO_MODS = { speed: 1, jump: 1, gravity: 1, enemy: 1 };
export class Player {
  constructor(groundY) { this.w = 48; this.h = 40; this.x = 120; this.y = groundY - this.h; this.vy = 0; this.groundY = groundY; this.onGround = true; }
  /** Einziger Sprung-Einstieg (Leertaste UND Touch). */
  jump(mods = NO_MODS) { if (this.onGround) { this.vy = -C.jumpForce * mods.jump; this.onGround = false; } }
  /**
   * @param {number} dt feste Schrittweite (s) @param {number} dir -1..1 @param {{x,y,w}[]} platforms @param {number} world Weltbreite @param {object} mods
   * Landung nur beim Fallen, wenn die Füße im letzten Schritt über der Kante waren.
   */
  update(dt, dir, platforms, world, mods = NO_MODS) {
    const prevFeet = this.y + this.h;
    this.x = Math.max(0, Math.min(world - this.w, this.x + dir * C.moveSpeed * mods.speed * dt));
    this.vy = Math.min(this.vy + C.gravity * mods.gravity * dt, C.maxFallSpeed); this.y += this.vy * dt; this.onGround = false;
    if (this.y + this.h >= this.groundY) { this.y = this.groundY - this.h; this.vy = 0; this.onGround = true; }
    for (const p of platforms) {
      if (this.vy >= 0 && prevFeet <= p.y && this.y + this.h >= p.y && this.x + this.w > p.x && this.x < p.x + p.w) {
        this.y = p.y - this.h; this.vy = 0; this.onGround = true;
      }
    }
  }
  draw(ctx) { Assets.draw(ctx, 'heldi', this.x, this.y, this.w, this.h); }
}
