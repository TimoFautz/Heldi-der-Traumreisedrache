/**
 * game.js – Zweck: Spielwelt (Mario-ähnlicher Seitenscroller) und Game-Loop.
 * Ziel: 5 Käse sammeln und zum Händler zurücklaufen. Das Spiel meldet nur Ereignisse
 * (cb.onMerchant), die Geschichte steuert main.js.
 * Physik: FESTER Zeitschritt (Accumulator) -> gleiche Simulation unabhängig von FPS/Gerät.
 * Darstellung: Weltkoordinaten sind logisch (Boden y=390); resize() skaliert so, dass alles sichtbar bleibt.
 * Algorithmen: Kamera folgt Heldi (geklemmt auf Weltgrenzen); Boggart-Treffer = Sprung von oben
 * besiegt ihn (Heldi fällt, Füße über Boggart), sonst Rückstoß mit 1 s Unverwundbarkeit.
 */
import { Player } from './player.js';
import { Boggart, Cheese, Merchant } from './boggart.js';
import { Assets } from './assets.js';
import { WORLD_CONFIG as W, PLAYER_CONFIG as C } from './config.js';

export class Game {
  /** @param {HTMLCanvasElement} canvas @param {Input} input @param {{onHud:Function,onMerchant:Function}} cb */
  constructor(canvas, input, cb) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.input = input; this.cb = cb;
    this.groundY = W.logicalHeight - W.groundMargin; this.running = false; this.paused = false; this.loopId = 0;
    this.acc = 0; this.fps = 0; this.scale = 1; this.viewW = W.minViewW; this.viewH = W.logicalHeight; this.resize();
  }
  /** Passt Canvas an den Bildschirm an (dpr-scharf). scale so, dass mind. minViewW x logicalHeight sichtbar sind. */
  resize() {
    const dpr = window.devicePixelRatio || 1, w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr); this.dpr = dpr;
    this.scale = Math.min(w / W.minViewW, h / W.logicalHeight);
    this.viewW = w / this.scale; this.viewH = h / this.scale;       // sichtbarer Weltausschnitt
  }
  start(level) {
    const L = level.layout; this.level = level; this.world = L.width; this.platforms = L.platforms.map(p => ({ x: p.x, y: this.groundY - p.above, w: p.w }));
    this.player = new Player(this.groundY); this.merchant = new Merchant(40, this.groundY);
    this.cheeses = L.cheese.map(([x, above]) => new Cheese(x, this.groundY - above - 34));
    this.boggarts = L.boggarts.map(([a, b]) => new Boggart(a, b, this.groundY));
    this.cheese = 0; this.total = L.cheese.length; this.score = 0; this.hitT = 0; this.cd = 1; this.acc = 0;
    this.running = true; this.paused = false; this.input.consumeJump(); this.cb.onHud(this); this.last = performance.now();
    const id = ++this.loopId; requestAnimationFrame(t => this.loop(t, id));
  }
  stop() { this.running = false; this.loopId++; }
  setPaused(p) { this.paused = p; this.last = performance.now(); this.input.consumeJump(); }

  loop(now, id) {
    if (!this.running || id !== this.loopId) return;
    const frame = Math.min((now - this.last) / 1000, W.maxFrameTime); this.last = now;
    window.heldiFps = this.fps = this.fps ? this.fps * 0.9 + (1 / Math.max(frame, 1e-3)) * 0.1 : 60;
    if (!this.paused) {
      this.acc += frame;                                             // Fixed-Timestep: Zeit sammeln, in festen Schritten simulieren
      while (this.acc >= W.fixedStep && !this.paused) { this.update(W.fixedStep); this.acc -= W.fixedStep; }
      this.cb.onHud(this);
    }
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
      else if (this.hitT <= 0) { this.hitT = 1; p.x = Math.max(0, p.x + (p.x < b.x ? -C.knockback : C.knockback)); this.score = Math.max(0, this.score - 5); }
    }
    this.boggarts = this.boggarts.filter(b => !b.dead);
    for (const c of this.cheeses) if (!c.got && c.hits(p)) { c.got = true; this.cheese++; this.score += 10; }
    this.cheeses = this.cheeses.filter(c => !c.got);
    // Händler berührt -> Story-Ereignis (Abschluss erst bei 5/5 UND erneuter Berührung)
    if (this.cd <= 0 && this.merchant.hits(p)) { this.cd = 3; this.cb.onMerchant(this); }
  }
  draw() {
    const { ctx, canvas, player: p } = this, s = this.scale * this.dpr;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    Assets.drawBackground(ctx, this.level, this.viewW, this.viewH);
    // Kamera: folgt Heldi (geklemmt); Welt unten am Bildschirm ausgerichtet
    const cam = Math.max(0, Math.min(this.world - this.viewW, p.x - this.viewW * 0.35));
    ctx.save(); ctx.translate(-cam, this.viewH - W.logicalHeight);
    ctx.fillStyle = this.level.ground; ctx.fillRect(cam - 10, this.groundY, this.viewW + 20, W.logicalHeight - this.groundY);
    ctx.fillStyle = '#8a5a2b'; this.platforms.forEach(pl => ctx.fillRect(pl.x, pl.y, pl.w, 14));
    this.merchant.draw(ctx); this.cheeses.forEach(c => c.draw(ctx)); this.boggarts.forEach(b => b.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = 0.4;
    p.draw(ctx); ctx.restore(); ctx.globalAlpha = 1;
  }
}
