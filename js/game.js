/**
 * game.js – Zweck: Generische Spielwelt (Seitenscroller) und Game-Loop. Inhalte kommen aus `adventure.level`;
 * das Missionsziel liefert missions.js (Engine kennt keine konkrete Mission).
 * Physik: FESTER Zeitschritt (Accumulator) -> gleiche Simulation auf jedem Gerät.
 * Darstellung: logische Weltkoordinaten (Boden y=390); resize() skaliert, Kamera folgt Heldi.
 * Zauber: adventure.spell (ID oder null) -> Definition aus spells.js; Effekte laufen über effects.js (datengetrieben).
 * Stomp: Sprung von oben besiegt Patrouillen-Boggarts; Seitenkontakt/Hindernis = Rückstoß + 1 s Unverwundbarkeit.
 */
import { Player } from './player.js';
import { Boggart, Npc, Obstacle, Collectible, Entity } from './boggart.js';
import { Assets } from './assets.js';
import { normalizeLevel } from './levels.js';
import { MISSIONS } from './missions.js';
import { SPELLS } from './spells.js';
import { EFFECTS } from './effects.js';
import { WORLD_CONFIG as W, PLAYER_CONFIG as C, SPELL_CONFIG as S } from './config.js';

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
  /** @param {object} adv Abenteuer { story, level } (Gameplay aus adv.level, Hintergrundbild aus adv.story.visuals) */
  start(adv) {
    const lv = adv.level, S = this.S = normalizeLevel(lv);
    this.adv = adv; this.visuals = adv.story.visuals; this.groundColor = lv.groundColor || '#4a8f3c'; this.world = S.width; this.H = S.height; this.groundY = S.groundY;
    this.m = lv.mission; this.mission = MISSIONS[lv.mission.type];
    this.platforms = S.platforms;
    this.obstacles = S.obstacles.map(o => new Obstacle(o.x, o.w, o.h, o.y));
    this.solids = [...this.platforms, ...this.obstacles.map(o => ({ x: o.x, y: o.y, w: o.w }))];   // landbar (Hindernisse auch von oben)
    this.boggarts = S.enemies.map(e => { const b = new Boggart(e.min, e.max, this.groundY, lv.enemyKey); b.y = e.y; return b; });
    this.npc = new Npc(S.npc ? S.npc.x : -9999, this.groundY, S.npc ? S.npc.key : 'merchant'); if (S.npc && S.npc.y != null) this.npc.y = S.npc.y;
    this.decorations = S.decorations.map(d => new Entity(d.x, d.y, d.w || 64, d.h || 64, d.key || 'deco'));
    this.checkpoints = S.checkpoints.map(c => new Entity(c.x, c.y, 32, 64, 'checkpoint'));
    this.player = new Player(this.groundY);
    if (S.start) { this.player.x = S.start.x; this.player.y = S.start.y; }
    this.respawn = { x: this.player.x, y: this.player.y };
    this.score = 0; this.hitT = 0; this.cd = 1; this.acc = 0; this.finished = false;
    // Zauber & Traumsand: nur wenn das Abenteuer einen Zauber definiert, sonst gibt es beides nicht
    // Zauber steht im Level (lv.spell, null = keiner); Traumsand/Zauber existieren nur mit Zauber
    this.spell = lv.spell ? SPELLS[lv.spell] : null; this.sand = 0; this.active = []; this.castT = 0;
    this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 };
    this.sandItems = this.spell ? S.sand.map(s => new Collectible(s.x, s.y, 'dreamsand', 24)) : [];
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
  /** Zustand für die Zauberanzeige (null = kein Zauber im Abenteuer -> HUD zeigt nichts). */
  spellState() {
    if (!this.spell) return null;
    return { spell: this.spell, sand: this.sand, active: this.active.length > 0, remaining: Math.max(0, this.castT), ready: this.sand >= this.spell.cost && !this.active.length };
  }
  /** Zauber wirken: Kosten abziehen, Effekte (aus der Zauberdefinition) starten. */
  cast() {
    this.sand -= this.spell.cost; this.castT = this.spell.duration;
    this.active = this.spell.effects.map(e => ({ h: EFFECTS[e.type], p: e }));
    this.active.forEach(a => a.h.start && a.h.start(this, a.p));
  }
  /** Pro Schritt: Multiplikatoren aus aktiven Effekten berechnen, Laufzeit herunterzählen, Effekte beenden. */
  applyEffects(dt) {
    this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 };
    if (!this.active.length) return;
    this.castT -= dt;
    this.active.forEach(a => { a.h.modify && a.h.modify(this.mods, a.p); a.h.update && a.h.update(this, dt, a.p); });
    if (this.castT <= 0) { this.active.forEach(a => a.h.end && a.h.end(this, a.p)); this.active = []; this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 }; }
  }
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
    this.applyEffects(dt);
    const wantsSpell = this.input.consumeSpell();                       // ohne Zauber im Abenteuer wirkungslos
    if (this.spell) {
      for (const s of this.sandItems) if (!s.got && s.hits(p)) { s.got = true; this.sand += S.sandValue; }
      this.sandItems = this.sandItems.filter(s => !s.got);
      if (wantsSpell && this.sand >= this.spell.cost && !this.active.length) this.cast();
    }
    if (this.input.consumeJump()) p.jump(this.mods);
    p.update(dt, this.input.direction, this.solids, this.world, this.mods);
    this.hitT = Math.max(0, this.hitT - dt); this.cd = Math.max(0, this.cd - dt);
    for (const b of this.boggarts) {
      b.update(dt, this.mods.enemy);
      if (b.dead || !b.hits(p)) continue;
      if (p.vy > 0 && p.y + p.h - p.vy * dt <= b.y + 12) { b.dead = true; p.vy = -420; this.score += 20; } else this.hurt(b.x);
    }
    this.boggarts = this.boggarts.filter(b => !b.dead);
    for (const o of this.obstacles) if (o.hits(p) && p.y + p.h > o.y + 8) this.hurt(o.x + o.w / 2);   // Seitenkontakt
    for (const c of this.checkpoints) if (!c.on && c.hits(p)) { c.on = true; this.respawn = { x: c.x, y: c.y }; }   // Kontrollpunkt aktivieren
    if (p.y > this.H + 200) { p.x = this.respawn.x; p.y = this.respawn.y; p.vy = 0; }                               // aus der Welt gefallen
    this.mission.update(this, dt, this.m);
  }
  draw() {
    const { ctx, player: p, visuals: v } = this, s = this.scale * this.dpr;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    Assets.drawBg(ctx, v.destination.key, this.viewW, this.viewH, v.destination.color, v.destination.label);
    // Kamera: horizontal folgt Heldi; vertikal folgt sie nur, wenn die Welt höher als der Bildschirm ist (sonst unten ausgerichtet)
    const cam = Math.max(0, Math.min(this.world - this.viewW, p.x - this.viewW * 0.35)), H = this.H;
    const camY = H <= this.viewH ? -(this.viewH - H) : Math.max(0, Math.min(H - this.viewH, p.y + p.h / 2 - this.viewH * 0.6));
    ctx.save(); ctx.translate(-cam, -camY);
    ctx.fillStyle = this.groundColor; ctx.fillRect(cam - 10, this.groundY, this.viewW + 20, H - this.groundY + 200);
    this.decorations.forEach(d => d.draw(ctx));
    ctx.fillStyle = '#8a5a2b'; this.platforms.forEach(pl => ctx.fillRect(pl.x, pl.y, pl.w, pl.h));
    this.checkpoints.forEach(c => { ctx.globalAlpha = c.on ? 1 : 0.5; c.draw(ctx); ctx.globalAlpha = 1; });
    this.obstacles.forEach(o => o.draw(ctx)); this.npc.draw(ctx); this.mission.draw(ctx, this, this.m);
    this.boggarts.forEach(b => b.draw(ctx)); this.sandItems.forEach(s => s.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = 0.4;
    if (this.active.length) { ctx.shadowColor = this.spell.color; ctx.shadowBlur = 30; }       // Zauber-Aura (Farbe aus der Definition)
    p.draw(ctx); ctx.shadowBlur = 0;
    if (this.active.length) { ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.fillText(this.spell.icon, p.x + p.w / 2, p.y - 6); ctx.textAlign = 'left'; }
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
