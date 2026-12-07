/**
 * game.js – Zweck: Spielwelt (Mario-ähnlicher Seitenscroller) und Game-Loop.
 * Ziel: 5 Käse sammeln und zum Händler zurücklaufen. Das Spiel meldet nur Ereignisse
 * (cb.onMerchant), die Geschichte steuert main.js.
 * Algorithmen: Kamera folgt Heldi (geklemmt auf Weltgrenzen); Boggart-Treffer = Sprung von oben
 * besiegt ihn (Heldi fällt, Füße über Boggart), sonst Rückstoß mit 1 s Unverwundbarkeit.
 */
import { Player } from './player.js';
import { Boggart, Cheese, Merchant } from './boggart.js';
import { Assets } from './assets.js';

export class Game {
  /** @param {HTMLCanvasElement} canvas @param {Input} input @param {{onHud:Function,onMerchant:Function}} cb */
  constructor(canvas, input, cb) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.input = input; this.cb = cb;
    this.groundY = canvas.height - 60; this.running = false; this.paused = false; this.loopId = 0;
  }
  start(level) {
    const L = level.layout; this.level = level; this.world = L.width; this.platforms = L.platforms;
    this.player = new Player(this.groundY); this.merchant = new Merchant(40, this.groundY);
    this.cheeses = L.cheese.map(([x, y]) => new Cheese(x, y));
    this.boggarts = L.boggarts.map(([a, b]) => new Boggart(a, b, this.groundY));
    this.cheese = 0; this.total = L.cheese.length; this.score = 0; this.hitT = 0; this.cd = 1;
    this.running = true; this.paused = false; this.input.consumeJump(); this.last = performance.now();
    const id = ++this.loopId; requestAnimationFrame(t => this.loop(t, id));
  }
  stop() { this.running = false; this.loopId++; }
  setPaused(p) { this.paused = p; this.last = performance.now(); this.input.consumeJump(); }

  loop(now, id) {
    if (!this.running || id !== this.loopId) return;
    const dt = Math.min((now - this.last) / 1000, 0.05); this.last = now;
    if (!this.paused) this.update(dt);
    this.draw();
    requestAnimationFrame(t => this.loop(t, id));
  }
  update(dt) {
    const p = this.player;
    if (this.input.consumeJump()) p.jump();
    p.update(dt, this.input.direction, this.platforms, this.world);
    this.hitT = Math.max(0, this.hitT - dt); this.cd = Math.max(0, this.cd - dt);
    for (const b of this.boggarts) {
      b.update(dt);
      if (b.dead || !b.hits(p)) continue;
      if (p.vy > 0 && p.y + p.h - p.vy * dt <= b.y + 12) { b.dead = true; p.vy = -420; this.score += 20; }   // Stomp
      else if (this.hitT <= 0) { this.hitT = 1; p.x = Math.max(0, p.x + (p.x < b.x ? -70 : 70)); this.score = Math.max(0, this.score - 5); }
    }
    this.boggarts = this.boggarts.filter(b => !b.dead);
    for (const c of this.cheeses) if (!c.got && c.hits(p)) { c.got = true; this.cheese++; this.score += 10; }
    this.cheeses = this.cheeses.filter(c => !c.got);
    // Händler berührt -> Story-Ereignis (Abschluss erst bei 5/5 UND erneuter Berührung)
    if (this.cd <= 0 && this.merchant.hits(p)) { this.cd = 3; this.cb.onMerchant(this); }
    this.cb.onHud(this);
  }
  draw() {
    const { ctx, canvas, player: p } = this;
    Assets.drawBackground(ctx, this.level, canvas.width, canvas.height);
    const cam = Math.max(0, Math.min(this.world - canvas.width, p.x - 250));
    ctx.save(); ctx.translate(-cam, 0);
    ctx.fillStyle = this.level.ground; ctx.fillRect(0, this.groundY, this.world, canvas.height - this.groundY);
    ctx.fillStyle = '#8a5a2b'; this.platforms.forEach(pl => ctx.fillRect(pl.x, pl.y, pl.w, 14));
    this.merchant.draw(ctx); this.cheeses.forEach(c => c.draw(ctx)); this.boggarts.forEach(b => b.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = 0.4;
    p.draw(ctx); ctx.restore(); ctx.globalAlpha = 1;
  }
}
