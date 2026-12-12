/**
 * game.js – Zweck: Generische Spielwelt (Seitenscroller) und Game-Loop. Inhalte kommen aus adventure.level (*.level.js);
 * das Missionsziel liefert missions.js, Gegner das Gegner-Register (enemies/), Zauber spells.js/effects.js.
 * Klare Trennung der Objektarten:
 *   Hindernisse/Plattformen (solids)  blockieren Bewegung (physics.js) – kein Schaden, kein Rückstoß
 *   Gegner & Gefahren                 verursachen Schaden (damage) – Lebenspunkte, Unverwundbarkeit, Blinken
 *   Missionsobjekte                   Käse, Glocke, Traumsand … werden eingesammelt/berührt, nie schädlich
 * Physik: FESTER Zeitschritt (Accumulator) -> gleiche Simulation auf jedem Gerät.
 * Darstellung: logische Weltkoordinaten; resize() skaliert, Kamera folgt Heldi (horizontal, vertikal bei hohen Leveln).
 */
import { Player } from './player.js';
import { Npc, Obstacle, Collectible, Entity, Hazard } from './entities.js';
import { enemyRegistry } from './enemies/index.js';
import { Assets } from './assets.js';
import { normalizeLevel } from './levels.js';
import { MISSIONS } from './missions.js';
import { SPELLS } from './spells.js';
import { RECHARGE, rechargeOf } from './recharge.js';
import { EFFECTS } from './effects.js';
import { WORLD_CONFIG as W, PLAYER_CONFIG as C, SPELL_CONFIG as SC } from './config.js';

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
    const lv = adv.level, L = this.S = normalizeLevel(lv);
    this.adv = adv; this.visuals = adv.story.visuals; this.groundColor = lv.groundColor || '#4a8f3c';
    this.world = L.width; this.H = L.height; this.groundY = L.groundY;
    this.m = lv.mission; this.mission = MISSIONS[lv.mission.type];
    this.platforms = L.platforms;
    this.obstacles = L.obstacles.map(o => new Obstacle(o.x, o.w, o.h, o.y));
    // feste Objekte: Plattformen + Hindernisse blockieren Bewegung (Plattform mit oneWay nur von oben betretbar)
    this.solids = [...L.platforms.map(p => ({ x: p.x, y: p.y, w: p.w, h: p.h, oneWay: !!p.oneWay })), ...this.obstacles.map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h }))];
    this.enemies = L.enemies.map(e => enemyRegistry.create(e));
    this.hazards = L.hazards.map(h => new Hazard(h.x, h.y, h.w, h.h, h.damage));
    this.water = L.water;                                         // Wasserzonen { x, y, w, h, requires? } (Fähigkeit, Standard 'underwater')
    this.npc = new Npc(L.npc ? L.npc.x : -9999, this.groundY, L.npc ? L.npc.key : 'merchant'); if (L.npc && L.npc.y != null) this.npc.y = L.npc.y;
    this.decorations = L.decorations.map(d => new Entity(d.x, d.y, d.w || 64, d.h || 64, d.key || 'deco'));
    this.checkpoints = L.checkpoints.map(c => new Entity(c.x, c.y, 32, 64, 'checkpoint'));
    this.player = new Player(this.groundY);
    if (L.start) { this.player.x = L.start.x; this.player.y = L.start.y; }
    this.maxHp = lv.maxHp ?? C.maxHp; this.hp = this.maxHp;
    // Zauber & Traumsand: nur wenn das Level einen Zauber definiert
    this.spell = lv.spell ? SPELLS[lv.spell] : null; this.sand = 0; this.active = []; this.castT = 0;
    this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 }; this.abilities = new Set();
    this.sandItems = this.spell ? L.sand.map(s => new Collectible(s.x, s.y, 'dreamsand', 24)) : [];
    // Aufladen: Mechaniken aus dem Level (Standard sandRespawn), völlig getrennt von der Zauberlogik
    this.recharge = this.spell ? rechargeOf(lv).map(c => ({ def: RECHARGE[c.type], cfg: { ...RECHARGE[c.type].defaults, ...c }, st: {} })) : [];
    this.toastCool = 0; this.floatT = 0; this.trapX = 0; this.deaths = 0;
    this.score = 0; this.hitT = 0; this.cd = 1; this.acc = 0; this.finished = false;
    this.mission.setup(this, this.m); this.snapCamera();
    this.lastSave = { x: this.player.x, y: this.player.y, state: this.snapshot(), cp: null };   // Levelstart = erster Speicherpunkt
    this.running = true; this.paused = false; this.input.consumeJump(); this.cb.onHud(this); this.last = performance.now();
    const id = ++this.loopId; requestAnimationFrame(t => this.loop(t, id));
  }
  stop() { this.running = false; this.loopId++; }
  setPaused(p) { this.paused = p; this.last = performance.now(); this.input.consumeJump(); }
  /** Mission erfüllt (von der Mission aufgerufen). */
  complete() { if (this.finished) return; this.finished = true; this.paused = true; this.cb.onComplete(this); }
  /** Kurzer Hinweis (von der Mission aufgerufen), Spiel läuft weiter. */
  hint(text) { this.cb.onHint(text); }
  get hasCheckpoint() { return !!this.lastSave.cp; }
  /** Fortschritt als reines Datenobjekt (Checkpoint): Lebenspunkte, Punkte, Traumsand, Zauberstatus, Missionsfortschritt. */
  snapshot() {
    return { hp: this.hp, score: this.score, sand: this.sand, castT: this.active.length ? this.castT : 0, sandGot: this.sandItems.map(x => !!x.got),
      mission: this.mission.snapshot ? this.mission.snapshot(this) : null };
  }
  restoreSnapshot(s) {
    this.score = s.score; this.sand = s.sand; this.sandItems.forEach((x, i) => { x.got = !!s.sandGot[i]; });
    this.active = []; this.castT = 0;
    if (this.spell && s.castT > 0) { this.castT = s.castT; this.active = this.spell.effects.map(e => ({ h: EFFECTS[e.type], p: e })); }   // Zauber läuft mit Restzeit weiter
    if (this.mission.restore) this.mission.restore(this, s.mission);
  }
  /** Neuer Speicherpunkt am Checkpoint c. */
  saveAt(c) {
    const first = !c.on; c.on = true;
    this.lastSave = { x: c.x, y: c.y + c.h - this.player.h, state: this.snapshot(), cp: c };
    this.cb.onHint('🚩 Checkpoint erreicht'); this.emit('checkpoint', { first });
  }
  /** Zurück zum letzten Speicherpunkt (Checkpoint, sonst Levelstart). Kein Neustart des Levels; Lebenspunkte mindestens `respawnMinHp`. */
  respawnAtSave(msg) {
    const sv = this.lastSave, p = this.player; this.restoreSnapshot(sv.state);
    this.hp = Math.max(sv.state.hp, Math.min(this.maxHp, C.respawnMinHp));
    p.x = sv.x; p.y = sv.y; p.vy = 0; p.knock = 0; this.hitT = C.invulnTime * 2; this.cd = 1; this.snapCamera();
    if (msg) this.cb.onHint(msg); this.cb.onHud(this);
  }
  /** Lebenspunkte 0: kein Level-Neustart, sondern Respawn am letzten Checkpoint bzw. am Levelstart. */
  die() { this.deaths++; this.respawnAtSave(this.lastSave.cp ? '💔 Zurück zum letzten Checkpoint' : '💔 Zurück zum Start'); }
  /** Traumsand dazugewinnen (Aufladeverfahren rufen das auf). */
  addSand(n) { if (this.spell) this.sand += n; }
  /** Alle Sandobjekte erscheinen wieder (Mechanik sandRespawn). */
  respawnSand() { this.sandItems.forEach(x => { x.got = false; }); this.cb.onHint('✨ Neuer Traumsand ist erschienen'); }
  /** Ereignis an die Aufladeverfahren weiterreichen. */
  emit(ev, data = {}) { this.recharge.forEach(r => r.def.on && r.def.on(ev, this, data, r.cfg)); }
  /** Von der Mission aufgerufen: Mission erfüllt. */
  /** Schaden an Heldi – NUR von Gegnern/Gefahren aufgerufen. Danach Unverwundbarkeit (hitT) mit Blinken. */
  damage(n, fromX) {
    if (this.hitT > 0 || this.finished) return;
    const p = this.player; this.hp = Math.max(0, this.hp - n); this.hitT = C.invulnTime; this.score = Math.max(0, this.score - 5);
    p.knockback(p.x + p.w / 2 < fromX ? -1 : 1);
    if (this.hp <= 0) this.die();
  }
  /** Zustand für die Zauberanzeige (null = kein Zauber im Level -> HUD zeigt nichts). */
  spellState() {
    if (!this.spell) return null;
    const active = this.active.length > 0, ready = this.sand >= this.spell.cost && !active;
    const empty = this.sandItems.length > 0 && this.sandItems.every(x => x.got);
    // status: active (läuft) · ready (bereit) · recharge (Sand weg, Aufladen erforderlich) · charging (sammeln, x / Kosten)
    return { spell: this.spell, sand: this.sand, active, remaining: Math.max(0, this.castT), ready, status: active ? 'active' : ready ? 'ready' : empty ? 'recharge' : 'charging' };
  }
  cast() {
    this.sand -= this.spell.cost; this.castT = this.spell.duration;
    this.active = this.spell.effects.map(e => ({ h: EFFECTS[e.type], p: e }));
    this.active.forEach(a => a.h.start && a.h.start(this, a.p));
  }
  /** Multiplikatoren UND Fähigkeiten aus den aktiven Zaubereffekten neu berechnen (ohne Zauber: Standardwerte, keine Fähigkeiten). */
  applyEffects(dt) {
    this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 }; this.abilities = new Set(); this.player.abilities = this.abilities;
    if (!this.active.length) return;
    this.castT -= dt;
    this.active.forEach(a => { a.h.modify && a.h.modify(this.mods, a.p, this.abilities); a.h.update && a.h.update(this, dt, a.p); });
    if (this.castT <= 0) { this.active.forEach(a => a.h.end && a.h.end(this, a.p)); this.active = []; this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 }; this.abilities = new Set(); this.player.abilities = this.abilities; }
  }
  hasAbility(name) { return this.abilities.has(name); }
  /**
   * Umgebungs-Hilfen gegen Frust/Softlocks: (1) Hinweis, wenn Heldi ohne Fähigkeit im Wasser treibt;
   * (2) Notausgang: steckt Heldi >6 s unter einem Dach (Wasserzone ohne Fähigkeit) fest, geht es zum letzten Speicherpunkt.
   */
  envWatch(dt, env) {
    this.toastCool = Math.max(0, this.toastCool - dt);
    if (env.mode !== 'float') { this.floatT = 0; this.trapT = 0; return; }
    if (this.floatT === 0 && this.toastCool <= 0) { this.cb.onHint(env.zone.hint || '🌊 Zu tief – ohne die richtige Fähigkeit kannst du hier nicht tauchen.'); this.toastCool = 6; }
    this.floatT += dt;
    const p = this.player, roofed = this.solids.some(s => !s.oneWay && p.x + p.w > s.x && p.x < s.x + s.w && s.y + s.h <= p.y + 2 && s.y + s.h >= p.y - 80);
    if (!roofed || Math.abs(p.x - this.trapX) > 40) { this.trapT = 0; this.trapX = p.x; } else this.trapT = (this.trapT || 0) + dt;
    if (this.trapT > 6) { this.trapT = 0; this.respawnAtSave('Zurück zum letzten Speicherpunkt'); }
  }
  /** Wasserzone, in der Heldis Mittelpunkt liegt (oder null). */
  waterAt(p) { const cx = p.x + p.w / 2, cy = p.y + p.h / 2; return this.water.find(z => cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h) || null; }
  /** Kamera-Zielposition: Heldi im Blick (horizontal 40 %, vertikal 55 %), beim Fallen etwas nach unten vorausschauen. */
  camTarget() {
    const p = this.player, H = this.H;
    const tx = Math.max(0, Math.min(Math.max(0, this.world - this.viewW), p.x + p.w / 2 - this.viewW * 0.4));
    const ty = H <= this.viewH ? -(this.viewH - H)                      // niedrige Welt: unten ausgerichtet
      : Math.max(0, Math.min(H - this.viewH, p.y + p.h / 2 - this.viewH * 0.55 + Math.max(-60, Math.min(120, p.vy * C.cameraLookDown))));
    return { tx, ty };
  }
  snapCamera() { const t = this.camTarget(); this.camX = t.tx; this.camY = t.ty; }
  /** Weiches Folgen (exponentielle Glättung, zeitschrittunabhängig): kein hektisches Springen der Ansicht. */
  updateCamera(dt) {
    const t = this.camTarget();
    this.camX += (t.tx - this.camX) * (1 - Math.exp(-C.cameraFollowX * dt));
    this.camY += (t.ty - this.camY) * (1 - Math.exp(-C.cameraFollowY * dt));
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
    const wantsSpell = this.input.consumeSpell();                       // ohne Zauber im Level wirkungslos
    if (this.spell) {
      for (const s of this.sandItems) if (!s.got && s.hits(p)) { s.got = true; this.sand += SC.sandValue; }
      if (wantsSpell && this.sand >= this.spell.cost && !this.active.length) this.cast();
    }
    // Umgebung: Wasser verlangt eine FÄHIGKEIT (zone.requires, Standard 'underwater') – Engine kennt keine Zaubernamen
    const zone = this.waterAt(p), swim = !!zone && p.hasAbility(zone.requires || 'underwater');
    const env = { mode: !zone ? 'air' : swim ? 'swim' : 'float', zone, held: !!this.input.jumpHeld };
    this.envWatch(dt, env);
    if (this.input.consumeJump()) p.jump(this.mods, env);
    p.update(dt, this.input.direction, this.solids, this.world, this.mods, env);   // Wände/Plattformen blockieren nur
    this.hitT = Math.max(0, this.hitT - dt); this.cd = Math.max(0, this.cd - dt);
    // Gegner: eigenes Verhalten; Stomp (von oben) verletzt den Gegner, sonst Schaden an Heldi
    for (const e of this.enemies) {
      e.update(dt, this);
      if (e.dead || !e.hits(p)) continue;
      if (e.stompable && p.vy > 0 && p.y + p.h - p.vy * dt <= e.y + 12) { if (e.hurt(1)) { p.vy = -420; this.score += e.dead ? 30 : 10; if (e.dead) this.emit('enemyDefeated', { enemy: e }); } }
      else if (e.damage > 0) this.damage(e.damage, e.x + e.w / 2);
    }
    this.enemies = this.enemies.filter(e => !e.dead);
    for (const h of this.hazards) if (h.hits(p)) this.damage(h.damage, h.x + h.w / 2);   // Fallen
    if (this.finished) return;
    for (const c of this.checkpoints) if (!c.on && c.hits(p)) this.saveAt(c);                // Checkpoint: Fortschritt speichern
    if (p.y > this.H + 200) this.respawnAtSave('Zurück zum letzten Speicherpunkt');   // aus der Welt gefallen
    this.mission.update(this, dt, this.m);
    this.recharge.forEach(r => r.def.update && r.def.update(this, dt, r.cfg, r.st));       // Aufladeverfahren (z. B. Sand-Respawn)
    this.updateCamera(dt);
  }
  draw() {
    const { ctx, player: p } = this, s = this.scale * this.dpr, v = this.visuals;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    Assets.drawBg(ctx, v.destination.key, this.viewW, this.viewH, v.destination.color, v.destination.label);
    // Kamera: horizontal folgt Heldi; vertikal nur, wenn die Welt höher als der Bildschirm ist (sonst unten ausgerichtet)
    const H = this.H, cam = Math.max(0, Math.min(Math.max(0, this.world - this.viewW), this.camX));
    const camY = H <= this.viewH ? -(this.viewH - H) : Math.max(0, Math.min(H - this.viewH, this.camY));
    ctx.save(); ctx.translate(-cam, -camY);
    ctx.fillStyle = this.groundColor; ctx.fillRect(cam - 10, this.groundY, this.viewW + 20, H - this.groundY + 200);
    this.decorations.forEach(d => d.draw(ctx));
    this.platforms.forEach(pl => { ctx.fillStyle = pl.oneWay ? '#c49a6c' : '#8a5a2b'; ctx.fillRect(pl.x, pl.y, pl.w, pl.h); });
    this.checkpoints.forEach(c => { ctx.globalAlpha = c.on ? 1 : 0.5; if (c === this.lastSave.cp) { ctx.shadowColor = '#fff176'; ctx.shadowBlur = 25; } c.draw(ctx); ctx.shadowBlur = 0; ctx.globalAlpha = 1; });   // aktiver Checkpoint leuchtet
    this.obstacles.forEach(o => o.draw(ctx)); this.hazards.forEach(h => h.draw(ctx)); this.npc.draw(ctx); this.mission.draw(ctx, this, this.m);
    this.enemies.forEach(e => e.draw(ctx)); this.sandItems.filter(si => !si.got).forEach(si => si.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = Math.floor(this.hitT * 10) % 2 ? 0.3 : 1;                // Blinken in der Unverwundbarkeit
    if (this.active.length) { ctx.shadowColor = this.spell.color; ctx.shadowBlur = 30; }           // Zauber-Aura (Farbe aus der Definition)
    p.draw(ctx); ctx.shadowBlur = 0;
    if (this.active.length) { ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.fillText(this.spell.icon, p.x + p.w / 2, p.y - 6); ctx.textAlign = 'left'; }
    this.drawWater(ctx, cam, camY);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  /** Wasserzonen halbtransparent über der Szene (Oberfläche mit Wellenlinie). */
  drawWater(ctx, cam, camY) {
    for (const z of this.water) {
      if (z.x > cam + this.viewW || z.x + z.w < cam || z.y > camY + this.viewH || z.y + z.h < camY) continue;
      ctx.fillStyle = 'rgba(40,140,230,0.38)'; ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath();
      const t = performance.now() / 600, x0 = Math.max(z.x, cam);
      for (let x = x0; x <= Math.min(z.x + z.w, cam + this.viewW); x += 8) { const y = z.y + Math.sin(x / 24 + t) * 2; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
    }
  }
}
