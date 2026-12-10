/**
 * Bearwolf.js – Zweck: der Bärwolf (Mischung aus Bär und Wolf, läuft auf zwei Beinen). Stärker als ein Boggart:
 * mehr Leben, mehr Schaden. Verhalten als kleine Zustandsmaschine:
 *   patrol -> (Heldi näher als detectRange und auf ähnlicher Höhe) -> chase -> (Heldi weiter als loseRange) -> patrol
 * Beim Verfolgen springt er über Hindernisse, wenn er blockiert wird. Weitere Zustände später: einfach in behave() ergänzen.
 */
import { Enemy } from './Enemy.js';
export class Bearwolf extends Enemy {
  static defaults = { ...Enemy.defaults, key: 'bearwolf', label: 'Bärwolf', color: '#6d4c41', w: 56, h: 64, hp: 3, damage: 2, speed: 80,
                      chaseSpeed: 190, detectRange: 380, loseRange: 560, jumpForce: 620, hitCooldown: 0.7 };
  constructor(def) { super(def); this.state = 'patrol'; }
  behave(dt, g) {
    const D = this.D, p = g.player, dx = p.x + p.w / 2 - (this.x + this.w / 2), dist = Math.abs(dx);
    if (this.state === 'patrol' && dist < D.detectRange && Math.abs(p.y - this.y) < 140) this.state = 'chase';
    else if (this.state === 'chase' && dist > D.loseRange) this.state = 'patrol';
    if (this.state === 'chase') {
      this.dir = dx >= 0 ? 1 : -1; this.vx = this.dir * D.chaseSpeed;
      if (this.blockedX && this.onGround) this.vy = -D.jumpForce;     // Hindernis überspringen
    } else {
      if (this.x <= this.min) this.dir = 1; else if (this.x >= this.max) this.dir = -1;
      if (this.blockedX) this.dir *= -1;
      this.vx = this.dir * this.speed;
    }
  }
}
