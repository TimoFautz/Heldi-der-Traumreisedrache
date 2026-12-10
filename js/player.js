/**
 * player.js – Zweck: Heldi. Bewegung über den gemeinsamen Physikkern (physics.js) mit PLAYER_CONFIG, festem Zeitschritt
 * und den Zauber-Multiplikatoren `mods` (speed/jump/gravity, Standard 1). Rückstoß nach Gegnerschaden als abklingender Impuls.
 */
import { Assets } from './assets.js';
import { stepBody } from './physics.js';
import { PLAYER_CONFIG as C } from './config.js';
const NO_MODS = { speed: 1, jump: 1, gravity: 1, enemy: 1 };
export class Player {
  constructor(groundY) { this.w = 48; this.h = 40; this.x = 120; this.y = groundY - this.h; this.vy = 0; this.groundY = groundY; this.onGround = true; this.knock = 0; this.blockedX = false; }
  /** Einziger Sprung-Einstieg (Leertaste UND Touch). */
  jump(mods = NO_MODS) { if (this.onGround) { this.vy = -C.jumpForce * mods.jump; this.onGround = false; } }
  /** Rückstoß-Impuls (dir = -1 links, 1 rechts); nur nach Schaden durch Gegner/Gefahren. */
  knockback(dir) { this.knock = dir * C.knockbackSpeed; }
  /** @param {number} dt feste Schrittweite (s) @param {number} dir -1..1 @param {object[]} solids feste Objekte @param {number} world Weltbreite @param {object} mods */
  update(dt, dir, solids, world, mods = NO_MODS) {
    this.knock *= Math.max(0, 1 - dt * 10);
    stepBody(this, dt, dir * C.moveSpeed * mods.speed + this.knock, solids, this.groundY, world, C.gravity * mods.gravity, C.maxFallSpeed);
  }
  draw(ctx) { Assets.draw(ctx, 'heldi', this.x, this.y, this.w, this.h); }
}
