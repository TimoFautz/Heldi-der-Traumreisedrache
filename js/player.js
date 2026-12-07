/**
 * player.js – Zweck: Heldi (Bewegung, Sprung, Schwerkraft, Plattform-Landung).
 */
import { Assets } from './assets.js';
export class Player {
  constructor(groundY) { this.w = 48; this.h = 40; this.x = 120; this.y = groundY - this.h; this.vy = 0; this.groundY = groundY; this.onGround = true; }
  jump() { if (this.onGround) { this.vy = -640; this.onGround = false; } }
  /**
   * Landung auf Plattformen: nur beim Fallen (vy>=0), wenn die Füße im letzten Frame
   * über der Plattform waren und jetzt darunter/auf Höhe liegen (verhindert Hochspringen von unten).
   * @param {number} dir -1..1 @param {{x,y,w}[]} platforms @param {number} world Weltbreite
   */
  update(dt, dir, platforms, world) {
    const prevFeet = this.y + this.h;
    this.x = Math.max(0, Math.min(world - this.w, this.x + dir * 240 * dt));
    this.vy += 1600 * dt; this.y += this.vy * dt; this.onGround = false;
    if (this.y + this.h >= this.groundY) { this.y = this.groundY - this.h; this.vy = 0; this.onGround = true; }
    for (const p of platforms) {
      if (this.vy >= 0 && prevFeet <= p.y && this.y + this.h >= p.y && this.x + this.w > p.x && this.x < p.x + p.w) {
        this.y = p.y - this.h; this.vy = 0; this.onGround = true;
      }
    }
  }
  draw(ctx) { Assets.draw(ctx, 'heldi', this.x, this.y, this.w, this.h); }
}
