/**
 * player.js – Zweck: Heldi. Bewegung über den gemeinsamen Physikkern (physics.js) mit PLAYER_CONFIG, festem Zeitschritt
 * und den Zauber-Multiplikatoren `mods` (speed/jump/gravity, Standard 1). Rückstoß nach Gegnerschaden als abklingender Impuls.
 */
import { Assets } from './assets.js';
import { stepBody } from './physics.js';
import { PLAYER_CONFIG as C } from './config.js';
const NO_MODS = { speed: 1, jump: 1, gravity: 1, enemy: 1 };
export class Player {
  constructor(groundY) { this.baseW = 48; this.baseH = 40; this.scale = 1; this.w = 48; this.h = 40; this.x = 120; this.y = groundY - this.h; this.vy = 0; this.groundY = groundY; this.onGround = true; this.knock = 0; this.blockedX = false; this.noPin = 0; this.abilities = new Set(); this.facing = 1; this.dash = null; this.boostX = 0; }
  /** Fähigkeiten kommen von Zaubern (Game füllt `abilities`). Levelobjekte fragen NUR hiernach, nie nach Zaubernamen. */
  hasAbility(name) { return this.abilities.has(name); }
  /**
   * Einziger Sprung-Einstieg (Leertaste UND Touch). env.mode: 'air' | 'swim' | 'float'.
   * Schwimmend: Tipp = Schwimmstoß nach oben (an der Oberfläche: normaler Sprung aus dem Wasser).
   */
  jump(mods = NO_MODS, env = null) {
    if (env && env.mode === 'swim') {
      if (this.y + this.h < env.zone.y + 30) { this.vy = -C.jumpForce * 0.85; this.noPin = 0.45; } else this.vy = -C.swimStroke;
      return;
    }
    if (this.onGround) { this.vy = -C.jumpForce * mods.jump; this.onGround = false; this.noPin = 0.45; }
  }
  /**
   * Größe ändern (Fähigkeiten shrink/grow): Füße bleiben, Mitte bleibt. Vergrößern nur, wenn Platz ist (sonst bleibt Heldi klein, bis wieder Platz da ist –
   * so steckt er nie in Wänden fest). @returns {boolean} true, wenn die neue Größe gilt
   */
  setScale(scale, solids, canGrow = true) {
    if (Math.abs(scale - this.scale) < 1e-3) return true;
    const w = this.baseW * scale, h = this.baseH * scale, x = this.x + this.w / 2 - w / 2, y = this.y + this.h - h;
    if (scale > this.scale) {
      if (!canGrow) return false;
      const r = { x, y, w, h };
      if (solids.some(s => !s.oneWay && r.x < s.x + s.w && r.x + r.w > s.x && r.y < s.y + s.h && r.y + r.h > s.y)) return false;
    }
    this.x = x; this.y = y; this.w = w; this.h = h; this.scale = scale; return true;
  }
  /** Rückstoß-Impuls (dir = -1 links, 1 rechts); nur nach Schaden durch Gegner/Gefahren. */
  knockback(dir) { this.knock = dir * C.knockbackSpeed; }
  /**
   * @param {number} dt feste Schrittweite (s) @param {number} dir -1..1 @param {object[]} solids feste Objekte @param {number} world Weltbreite @param {object} mods
   * @param {{mode:string,zone:object,held:boolean}} env Umgebung: Luft / schwimmen (Fähigkeit "underwater") / an der Oberfläche treiben (ohne Fähigkeit)
   */
  update(dt, dir, solids, world, mods = NO_MODS, env = { mode: 'air' }) {
    if (dir) this.facing = dir > 0 ? 1 : -1;
    if (this.dash) {                                        // aktive Fähigkeit "dash": Schub in Zielrichtung (keine Schwerkraft)
      const d = this.dash; d.t -= dt; this.vy = d.vy;
      stepBody(this, dt, d.vx, solids, this.groundY, world, 0, C.maxFallSpeed);
      if (d.t <= 0) { this.vy = d.vy * 0.3; this.boostX = d.vx * 0.3; this.dash = null; }
      return;
    }                // Blickrichtung (Fernangriff, Kamera-Vorausschau)
    this.knock *= Math.max(0, 1 - dt * 10); this.noPin = Math.max(0, this.noPin - dt);
    let g = C.gravity * mods.gravity, sp = C.moveSpeed * mods.speed, target = 0;
    if (env.mode === 'swim') {                              // tauchen: langsam, fast schwerelos
      sp *= C.swimSpeedFactor; g = C.gravity * C.swimGravityFactor;
      this.vy *= Math.max(0, 1 - C.swimDrag * dt);
      if (env.held) this.vy -= C.swimUpAccel * dt;
      this.vy = Math.max(-C.swimUpSpeed, Math.min(C.swimSink, this.vy));
    } else if (env.mode === 'float') {                      // ohne Fähigkeit: an die Oberfläche gedrückt, kein Tauchen
      sp *= C.floatSpeedFactor;
      if (this.noPin <= 0) { target = env.zone.y + C.surfaceDepth; g = 0; this.vy = Math.max(-C.surfaceRise, Math.min(C.surfaceSink, (target - (this.y + this.h)) * C.surfacePull)); }
      else g *= 0.6;
    }
    const maxFall = this.hasAbility('glide') && !this.onGround ? C.glideFall : C.maxFallSpeed;   // Fähigkeit glide: langsames Gleiten statt Fallen
    this.boostX *= Math.max(0, 1 - dt * 3);                 // seitlicher Schub (Luftsprung) klingt langsam ab
    stepBody(this, dt, dir * sp + this.knock + this.boostX, solids, this.groundY, world, g, maxFall);
    if (target && Math.abs(target - (this.y + this.h)) < 8) this.onGround = true;   // an der Oberfläche darf man herausspringen
  }
  draw(ctx) { Assets.draw(ctx, 'heldi', this.x, this.y, this.w, this.h); }
}
