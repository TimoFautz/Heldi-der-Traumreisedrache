/**
 * player.js – Zweck: Heldi. Physik nutzt ausschließlich PLAYER_CONFIG und die feste Schrittweite dt
 * (semi-implizites Euler-Verfahren) -> Sprung ist auf jedem Gerät exakt gleich.
 */
import { Assets } from './assets.js';
import { PLAYER_CONFIG as C } from './config.js';
export class Player {
  constructor(groundY) { this.w = 48; this.h = 40; this.x = 120; this.y = groundY - this.h; this.vy = 0; this.groundY = groundY; this.onGround = true; }
  /** Einziger Sprung-Einstieg (Leertaste UND Touch rufen denselben Code auf). */
  jump() { if (this.onGround) { this.vy = -C.jumpForce; this.onGround = false; } }
  /**
   * @param {number} dt feste Schrittweite (s) @param {number} dir -1..1 @param {{x,y,w}[]} platforms @param {number} world Weltbreite
   * Plattform-Landung nur beim Fallen, wenn die Füße im letzten Schritt über der Kante waren.
   */
  update(dt, dir, platforms, world) {
    const prevFeet = this.y + this.h;
    this.x = Math.max(0, Math.min(world - this.w, this.x + dir * C.moveSpeed * dt));
    this.vy = Math.min(this.vy + C.gravity * dt, C.maxFallSpeed); this.y += this.vy * dt; this.onGround = false;
    if (this.y + this.h >= this.groundY) { this.y = this.groundY - this.h; this.vy = 0; this.onGround = true; }
    for (const p of platforms) {
      if (this.vy >= 0 && prevFeet <= p.y && this.y + this.h >= p.y && this.x + this.w > p.x && this.x < p.x + p.w) {
        this.y = p.y - this.h; this.vy = 0; this.onGround = true;
      }
    }
  }
  draw(ctx) { Assets.draw(ctx, 'heldi', this.x, this.y, this.w, this.h); }
}
