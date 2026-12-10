/**
 * Boggart.js – Zweck: der Boggart (lustiger Kobold). Zwei Varianten:
 *  - Boggart: läuft zwischen min/max hin und her (dreht an Wänden um), von oben besiegbar.
 *  - FleeingBoggart: Missionsziel der reach-Mission (z. B. trägt die Glocke), flieht nach rechts, richtet keinen Schaden an.
 */
import { Enemy } from './Enemy.js';
import { Assets } from '../assets.js';
import { PLAYER_CONFIG as C } from '../config.js';

export class Boggart extends Enemy {
  static defaults = { ...Enemy.defaults };
  behave() {
    if (this.x <= this.min) this.dir = 1; else if (this.x >= this.max) this.dir = -1;
    if (this.blockedX) this.dir *= -1;                               // an Wand/Hindernis umdrehen
    this.vx = this.dir * this.speed;
  }
}
/**
 * Fliehender Boggart: läuft deterministisch (kein Zufall) nach rechts bis endX; alle 4 s stolpert er 0,8 s; wartet, wenn
 * Heldi zu weit zurückliegt; hüpft (optisch) über Hindernisse. Trägt optional ein Objekt über dem Kopf (carry).
 */
export class FleeingBoggart extends Enemy {
  static defaults = { ...Enemy.defaults, damage: 0, stompable: false, physics: false };
  constructor(x, groundY, key, endX, carry, speed) {
    super({ x, y: groundY - 40, range: 0 }); this.key = key; this.groundY = groundY; this.endX = endX; this.carry = carry; this.fleeSpeed = speed || C.chaseSpeed; this.t = 0;
  }
  update(dt, g) {
    this.t += dt;
    let v = this.fleeSpeed * g.mods.enemy;
    if (this.x - g.player.x > C.chaseWaitDistance) v = 0;            // Spieler weit hinten -> kurz warten
    if (this.t % 4 > 3.2) v *= 0.2;                                  // Stolpern: Chance zum Aufholen
    this.x = Math.min(this.endX, this.x + v * dt);
    const over = g.obstacles.find(o => this.x + this.w > o.x && this.x < o.x + o.w);
    this.y = this.groundY - this.h - (over ? over.h + 6 : 0);        // hüpft über Hindernisse
  }
  draw(ctx) { super.draw(ctx); if (this.carry) Assets.draw(ctx, this.carry, this.x + 5, this.y - 30, 30, 30); }
}
