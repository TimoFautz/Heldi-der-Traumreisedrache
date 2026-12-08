/**
 * game.js – Zweck: Generische Spielwelt (Seitenscroller) und Game-Loop. Alle Inhalte kommen aus `adventure.level`
 * und `adventure.visuals` – hier steht nichts Abenteuer-Spezifisches.
 * Physik: FESTER Zeitschritt (Accumulator) -> gleiche Simulation auf jedem Gerät.
 * Darstellung: logische Weltkoordinaten (Boden y=390); resize() skaliert, Kamera folgt Heldi.
 * Stomp: Sprung von oben besiegt Gegner; sonst Rückstoß + 1 s Unverwundbarkeit.
 */
import { Player } from './player.js';
import { Boggart, Collectible, Npc } from './boggart.js';
import { Assets } from './assets.js';
import { DEFAULT_LAYOUT } from './levels.js';
import { WORLD_CONFIG as W, PLAYER_CONFIG as C } from './config.js';

export class Game {
  /** @param {HTMLCanvasElement} canvas @param {Input} input @param {{onHud:Function,onNpc:Function}} cb */
  constructor(canvas, input, cb) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.input = input; this.cb = cb;
    this.groundY = W.logicalHeight - W.groundMargin; this.running = false; this.paused = false; this.loopId = 0;
    this.acc = 0; this.fps = 0; this.scale = 1; this.viewW = W.minViewW; this.viewH = W.logicalHeight; this.resize();
  }
  /** Passt Canvas an den Bildschirm an (dpr-scharf); mind. minViewW x logicalHeight bleiben sichtbar. */
  resize() {
    const dpr = window.devicePixelRatio || 1, w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr); this.dpr = dpr;
    this.scale = Math.min(w / W.minViewW, h / W.logicalHeight);
    this.viewW = w / this.scale; this.viewH = h / this.scale;
  }
  /** @param {object} adv das aktuelle Abenteuer (nutzt adv.level + adv.visuals) */
  start(adv) {
    const lv = adv.level, L = { ...DEFAULT_LAYOUT, ...(lv.layout || {}) };
    this.adv = adv; this.visuals = adv.visuals; this.world = L.width;
    this.platforms = L.platforms.map(p => ({ x: p.x, y: this.groundY - p.above, w: p.w }));
    const amount = Math.min(lv.amount, L.itemSpots.length);
    this.items = L.itemSpots.slice(0, amount).map(([x, a]) => new Collectible(x, this.groundY - a - 34, lv.targetItem));
    this.boggarts = L.enemies.slice(0, lv.enemies ?? L.enemies.length).map(([a, b]) => new Boggart(a, b, this.groundY, lv.enemyKey));
    this.npc = new Npc(40, this.groundY, lv.npc.key); this.player = new Player(this.groundY);
    this.collected = 0; this.total = amount; this.score = 0; this.hitT = 0; this.cd = 1; this.acc = 0;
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
    p.update(dt, this.input.direction, this.platforms, this.world);
    this.hitT = Math.max(0, this.hitT - dt); this.cd = Math.max(0, this.cd - dt);
    for (const b of this.boggarts) {
      b.update(dt);
      if (b.dead || !b.hits(p)) continue;
      if (p.vy > 0 && p.y + p.h - p.vy * dt <= b.y + 12) { b.dead = true; p.vy = -420; this.score += 20; }
      else if (this.hitT <= 0) { this.hitT = 1; p.x = Math.max(0, p.x + (p.x < b.x ? -C.knockback : C.knockback)); this.score = Math.max(0, this.score - 5); }
    }
    this.boggarts = this.boggarts.filter(b => !b.dead);
    for (const c of this.items) if (!c.got && c.hits(p)) { c.got = true; this.collected++; this.score += 10; }
    this.items = this.items.filter(c => !c.got);
    // NPC berührt -> Ereignis; die Szene entscheidet anhand des Missionstyps, ob das Ziel erreicht ist
    if (this.cd <= 0 && this.npc.hits(p)) { this.cd = 3; this.cb.onNpc(this); }
  }
  draw() {
    const { ctx, player: p, visuals: v } = this, s = this.scale * this.dpr;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    Assets.drawBg(ctx, v.destination.key, this.viewW, this.viewH, v.destination.color, v.destination.label);
    const cam = Math.max(0, Math.min(this.world - this.viewW, p.x - this.viewW * 0.35));
    ctx.save(); ctx.translate(-cam, this.viewH - W.logicalHeight);
    ctx.fillStyle = v.ground || '#4a8f3c'; ctx.fillRect(cam - 10, this.groundY, this.viewW + 20, W.logicalHeight - this.groundY);
    ctx.fillStyle = '#8a5a2b'; this.platforms.forEach(pl => ctx.fillRect(pl.x, pl.y, pl.w, 14));
    this.npc.draw(ctx); this.items.forEach(c => c.draw(ctx)); this.boggarts.forEach(b => b.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = 0.4;
    p.draw(ctx); ctx.restore(); ctx.globalAlpha = 1;
  }
}
