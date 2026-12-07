/**
 * game.js – Zweck: Spiellogik und Game-Loop (requestAnimationFrame).
 * Algorithmus: Pro Frame wird dt berechnet, Objekte werden gespawnt (Zufallsintervall),
 * bewegt (nach links, simuliert Vorwärtslauf) und per AABB gegen Heldi geprüft.
 */
import { Player } from './player.js';
import { Boggart, Collectible } from './boggart.js';

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('./input.js').Input} input
   * @param {{onFinish:Function,onHud:Function}} cb Rückrufe an die UI
   */
  constructor(canvas, input, cb) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.input = input; this.cb = cb;
    this.groundY = canvas.height - 60; this.running = false; this.paused = false;
  }
  /** @param {object} level Level-Daten aus levels.js */
  start(level) {
    this.level = level; this.player = new Player(this.groundY); this.entities = [];
    this.stars = 0; this.shards = 0; this.score = 0; this.distance = 0; this.spawnT = 0; this.hitT = 0;
    this.running = true; this.paused = false; this.last = performance.now();
    requestAnimationFrame(t => this.loop(t));
  }
  stop() { this.running = false; }
  setPaused(p) { this.paused = p; this.last = performance.now(); }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 0.05); this.last = now;
    if (!this.paused) { this.update(dt); this.draw(); }
    requestAnimationFrame(t => this.loop(t));
  }
  update(dt) {
    const L = this.level;
    if (this.input.consumeJump()) this.player.jump();
    this.player.update(dt, this.input.direction);
    this.distance += L.speed * dt / 100;                   // "Meter"
    this.hitT = Math.max(0, this.hitT - dt);
    this.spawnT -= dt;
    if (this.spawnT <= 0) {                                // Zufälliges Spawnen
      this.spawnT = 0.8 + Math.random() * 1.0;
      const r = Math.random(), x = this.canvas.width + 20;
      if (r < 0.45) this.entities.push(new Boggart(x, this.groundY));
      else this.entities.push(new Collectible(x, this.groundY - 40 - Math.random() * 110, r < 0.85 ? 'star' : 'shard'));
    }
    for (const e of this.entities) {
      e.update(dt, L.speed);
      if (!e.dead && e.hits(this.player)) {
        e.dead = true;
        if (e instanceof Boggart) { this.hitT = 0.5; this.score = Math.max(0, this.score - 5); }
        else if (e.type === 'star') { this.stars++; this.score += 10; }
        else { this.shards++; this.score += 25; }
      }
    }
    this.entities = this.entities.filter(e => !e.dead && e.x > -60);
    this.cb.onHud(this);
    if (this.distance >= L.length) { this.running = false; this.cb.onFinish(this); }
  }
  draw() {
    const { ctx, canvas, level } = this;
    ctx.fillStyle = level.sky; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '60px serif'; ctx.textBaseline = 'top';
    ctx.fillText(level.icon, (canvas.width - (this.distance * 40) % (canvas.width + 120)), 60); // Parallax-Kulisse
    ctx.fillStyle = level.ground; ctx.fillRect(0, this.groundY, canvas.width, canvas.height - this.groundY);
    this.entities.forEach(e => e.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = 0.4;              // Blinken bei Treffer
    this.player.draw(ctx); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,.7)';                // Fortschrittsbalken
    ctx.fillRect(0, canvas.height - 8, canvas.width * Math.min(1, this.distance / level.length), 8);
  }
}
