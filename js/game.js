/**
 * game.js – Zweck: Generische Spielwelt (Seitenscroller) und Game-Loop. Inhalte kommen aus `adventure.level`;
 * das Missionsziel liefert missions.js (Engine kennt keine konkrete Mission).
 * Physik: FESTER Zeitschritt (Accumulator) -> gleiche Simulation auf jedem Gerät.
 * Darstellung: logische Weltkoordinaten (Boden y=390); resize() skaliert, Kamera folgt Heldi.
 * Stomp: Sprung von oben besiegt Patrouillen-Boggarts; Seitenkontakt/Hindernis = Rückstoß + 1 s Unverwundbarkeit.
 */
import { Player } from './player.js';
import { Boggart, Npc, Obstacle } from './boggart.js';
import { Assets } from './assets.js';
import { DEFAULT_LAYOUT } from './levels.js';
import { MISSIONS } from './missions.js';
import { WORLD_CONFIG as W, PLAYER_CONFIG as C } from './config.js';

export class Game {
  /** @param {HTMLCanvasElement} canvas @param {Input} input @param {{onHud:Function,onComplete:Function,onHint:Function}} cb */
  constructor(canvas, input, cb) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.input = input; this.cb = cb;
    this.groundY = W.logicalHeight - W.groundMargin; this.running = false; this.paused = false; this.loopId = 0;
    this.acc = 0; this.fps = 0; this.scale = 1; this.viewW = W.minViewW; this.viewH = W.logicalHeight; this.resize();
  }
  resize() {
    const dpr = window.devicePixelRatio || 1, w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr); this.dpr = dpr;
    this.scale = Math.min(w / W.minViewW, h / W.logicalHeight);
    this.viewW = w / this.scale; this.viewH = h / this.scale;
  }
  /** @param {object} adv Abenteuer (nutzt adv.level, adv.visuals) */
  start(adv) {
    const lv = adv.level, L = this.layout = { ...DEFAULT_LAYOUT, ...(lv.layout || {}) };
    this.adv = adv; this.visuals = adv.visuals; this.world = L.width; this.m = lv.mission; this.mission = MISSIONS[lv.mission.type];
    this.platforms = L.platforms.map(p => ({ x: p.x, y: this.groundY - p.above, w: p.w }));
    this.obstacles = L.obstacles.map(o => new Obstacle(o.x, o.w, o.h, this.groundY));
    this.solids = [...this.platforms, ...this.obstacles.map(o => ({ x: o.x, y: o.y, w: o.w }))];   // landbar (Hindernisse auch von oben)
    this.boggarts = L.enemies.slice(0, lv.enemies ?? L.enemies.length).map(([a, b]) => new Boggart(a, b, this.groundY, lv.enemyKey));
    this.npc = new Npc(40, this.groundY, lv.npc.key); this.player = new Player(this.groundY);
    this.score = 0; this.hitT = 0; this.cd = 1; this.acc = 0; this.finished = false;
    this.mission.setup(this, this.m);
    this.running = true; this.paused = false; this.input.consumeJump(); this.cb.onHud(this); this.last = performance.now();
    const id = ++this.loopId; requestAnimationFrame(t => this.loop(t, id));
  }
  stop() { this.running = false; this.loopId++; }
  setPaused(p) { this.paused = p; this.last = performance.now(); this.input.consumeJump(); }
  /** Von der Mission aufgerufen: Ziel erreicht -> Szene beenden (Spielschritte stoppen sofort). */
  complete() { if (this.finished) return; this.finished = true; this.paused = true; this.cb.onComplete(this); }
  /** Von der Mission aufgerufen: kurzer Hinweis, Spiel läuft weiter. */
  hint(text) { this.cb.onHint(text); }
  hurt(fromX) {
    if (this.hitT > 0) return;
    const p = this.player; this.hitT = 1; p.x = Math.max(0, p.x + (p.x < fromX ? -C.knockback : C.knockback)); this.score = Math.max(0, this.score - 5);
  }
  loop(now, id) {
    if (!this.running || id !== this.loopId) return;
    const frame = Math.min((now - this.last) / 1000, W.maxFrameTime); this.last = now;
    window.heldiFps = this.fps = this.fps ? this.fps * 0.9 + (1 / Math.max(frame, 1e-3)) * 0.1 : 60;
    if (!this.paused) {
      this.acc += frame;                                    // Fixed-Timestep
      while (this.acc >= W.fixedStep && !this.paused) { this.update(W.fixedStep); this.acc -= W.fixedStep; }
      this.cb.onHud(this);
    }
    this.draw();
    requestAnimationFrame(t => this.loop(t, id));
  }
  update(dt) {
    const p = this.player;
    if (this.input.consumeJump()) p.jump();
    p.update(dt, this.input.direction, this.solids, this.world);
    this.hitT = Math.max(0, this.hitT - dt); this.cd = Math.max(0, this.cd - dt);
    for (const b of this.boggarts) {
      b.update(dt);
      if (b.dead || !b.hits(p)) continue;
      if (p.vy > 0 && p.y + p.h - p.vy * dt <= b.y + 12) { b.dead = true; p.vy = -420; this.score += 20; } else this.hurt(b.x);
    }
    this.boggarts = this.boggarts.filter(b => !b.dead);
    for (const o of this.obstacles) if (o.hits(p) && p.y + p.h > o.y + 8) this.hurt(o.x + o.w / 2);   // Seitenkontakt
    this.mission.update(this, dt, this.m);
  }
  draw() {
    const { ctx, player: p, visuals: v } = this, s = this.scale * this.dpr;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    Assets.drawBg(ctx, v.destination.key, this.viewW, this.viewH, v.destination.color, v.destination.label);
    const cam = Math.max(0, Math.min(this.world - this.viewW, p.x - this.viewW * 0.35));
    ctx.save(); ctx.translate(-cam, this.viewH - W.logicalHeight);
    ctx.fillStyle = v.ground || '#4a8f3c'; ctx.fillRect(cam - 10, this.groundY, this.viewW + 20, W.logicalHeight - this.groundY);
    ctx.fillStyle = '#8a5a2b'; this.platforms.forEach(pl => ctx.fillRect(pl.x, pl.y, pl.w, 14));
    this.obstacles.forEach(o => o.draw(ctx)); this.npc.draw(ctx); this.mission.draw(ctx, this, this.m);
    this.boggarts.forEach(b => b.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = 0.4;
    p.draw(ctx); ctx.restore(); ctx.globalAlpha = 1;
  }
}
