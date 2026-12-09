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
  /** @param {number} s Tempo-Multiplikator (Zauber, Standard 1) */
  update(dt, s = 1) { this.x += this.vx * dt * s; if (this.x < this.min) this.vx = C.boggartSpeed; else if (this.x > this.max) this.vx = -C.boggartSpeed; }
}
export class Collectible extends Entity { constructor(x, y, key, size = 34) { super(x, y, size, size, key); } }
export class Npc extends Entity { constructor(x, groundY, key) { super(x, groundY - 64, 50, 64, key); } }
/** Hindernis auf dem Boden (Kiste o. Ä.): Seitenkontakt = Rückstoß, von oben betretbar. */
export class Obstacle extends Entity { constructor(x, w, h, groundY, key = 'obstacle') { super(x, groundY - h, w, h, key); } }
/**
 * Fliehender Boggart (reach-Mission): läuft nach rechts bis zum Levelende (endX).
 * Deterministisch (kein Zufall): alle 4 s stolpert er 0,8 s; wartet, wenn der Spieler zu weit zurückliegt;
 * hüpft über Hindernisse. Trägt optional ein Objekt (z. B. die Glocke) über dem Kopf.
 */
export class Chaser extends Entity {
  constructor(x, groundY, key, endX, carry, speed) { super(x, groundY - 40, 40, 40, key); this.groundY = groundY; this.endX = endX; this.carry = carry; this.speed = speed || C.chaseSpeed; this.t = 0; }
  update(dt, g) {
    this.t += dt;
    let v = this.speed * g.mods.enemy;
    if (this.x - g.player.x > C.chaseWaitDistance) v = 0;          // Spieler weit hinten -> kurz warten
    if (this.t % 4 > 3.2) v *= 0.2;                               // Stolpern: Chance zum Aufholen
    this.x = Math.min(this.endX, this.x + v * dt);
    const over = g.obstacles.find(o => this.x + this.w > o.x && this.x < o.x + o.w);
    this.y = this.groundY - this.h - (over ? over.h + 6 : 0);     // hüpft über Hindernisse
  }
  draw(ctx) { super.draw(ctx); if (this.carry) Assets.draw(ctx, this.carry, this.x + 5, this.y - 30, 30, 30); }
}
