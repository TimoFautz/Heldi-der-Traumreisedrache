/**
 * game.js – Zweck: Generische Spielwelt (Seitenscroller) und Game-Loop. Inhalte kommen aus adventure.level (*.level.js);
 * das Missionsziel liefert missions.js, Gegner das Gegner-Register (enemies/), Zauber spells.js + aktive Magie abilities/ (einheitliche Eingabe: halten → ziehen → loslassen).
 * Projektile (js/projectiles/): generisch aus dem Register; Heldis Feuerbälle (team 'player') treffen Gegner, nie Heldi; Gegnerschleim (team 'enemy') trifft Heldi.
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
import { SpellManager } from './spellManager.js';
import { RECHARGE, rechargeOf } from './recharge.js';
import { EFFECTS } from './effects.js';
import { WORLD_CONFIG as W, PLAYER_CONFIG as C, SPELL_CONFIG as SC, CAMERA_CONFIG as CC, ABILITY_SCALES, MAGIC_CONFIG as MG } from './config.js';
import { platformRegistry } from './platforms/index.js';
import { Projectile } from './projectiles/Projectile.js';
import { projectileRegistry } from './projectiles/index.js';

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
    // Plattformen: jeder Typ (solid, oneWay, breakable, moving, auto, pushable …) kommt aus dem Plattform-Register
    this.platformObjs = L.platforms.map(p => platformRegistry.create(p)); this.platforms = this.platformObjs;
    this.obstacles = L.obstacles.map(o => new Obstacle(o.x, o.w, o.h, o.y));
    this.obstacleSolids = this.obstacles.map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h }));
    this.rebuildSolids();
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
    // Zauber: Zustandsmaschine (CHARGING → READY → ACTIVE → EXPIRED). Ohne Zauber im Level gibt es weder Traumsand noch Zauberzustand.
    this.spell = lv.spell ? SPELLS[lv.spell] : null; this.sand = 0;
    this.spellMgr = this.spell ? new SpellManager(this, this.spell) : null; this.input.magicEnabled = false; if (this.input.cancelMagic) this.input.cancelMagic();
    this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 }; this.abilities = new Set();
    this.sandItems = this.spell ? L.sand.map(s => new Collectible(s.x, s.y, 'dreamsand', 24)) : [];
    // Aufladen: Mechaniken aus dem Level (Standard sandRespawn), völlig getrennt von der Zauberlogik
    this.recharge = this.spell ? rechargeOf(lv).map(c => ({ def: RECHARGE[c.type], cfg: { ...RECHARGE[c.type].defaults, ...c }, st: {} })) : [];
    this.projectiles = []; this.lookX = 0; this.camPrevX = 0; this.stillT = 0; this.moveDir = 0;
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
    return { hp: this.hp, score: this.score, sand: this.sand, spell: this.spellMgr ? this.spellMgr.snapshot() : null, sandGot: this.sandItems.map(x => !!x.got),
      mission: this.mission.snapshot ? this.mission.snapshot(this) : null, platforms: this.platformObjs.map(p => p.snapshot()) };
  }
  restoreSnapshot(s) {
    this.score = s.score; this.sand = s.sand; this.sandItems.forEach((x, i) => { x.got = !!s.sandGot[i]; });
    if (this.spellMgr) this.spellMgr.restore(s.spell);                                                 // Zauberzustand (aktiv mit Restzeit / aufladend)
    if (this.mission.restore) this.mission.restore(this, s.mission);
    this.platformObjs.forEach((p, i) => s.platforms[i] && p.restore(s.platforms[i])); this.rebuildSolids();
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
    this.projectiles = []; p.x = sv.x; p.y = sv.y; p.vy = 0; p.knock = 0; this.hitT = C.invulnTime * 2; this.cd = 1; this.snapCamera();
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
  /** Zustand für das HUD (null = kein Zauber im Level → nichts anzeigen). */
  spellState() {
    const m = this.spellMgr; if (!m) return null;
    const empty = this.sandItems.length > 0 && this.sandItems.every(x => x.got);
    return { spell: this.spell, state: m.state, sand: this.sand, cost: m.cost, remaining: Math.max(0, m.remaining), hasActive: !!m.ability, recharge: m.state === 'charging' && empty };
  }
  /** Multiplikatoren UND Fähigkeiten aus den wirkenden Effekten neu berechnen – passive Effekte gelten NUR im Zustand ACTIVE. */
  applyEffects(dt) {
    this.mods = { speed: 1, jump: 1, gravity: 1, enemy: 1 }; this.abilities = new Set(); this.player.abilities = this.abilities;
    if (!this.spellMgr || !this.spellMgr.isActive) return;
    this.spell.effects.map(e => ({ h: EFFECTS[e.type], p: e })).forEach(a => { a.h.modify && a.h.modify(this.mods, a.p, this.abilities); a.h.update && a.h.update(this, dt, a.p); });
  }
  hasAbility(name) { return this.abilities.has(name); }
  /** Feste Objekte neu sammeln: aktive Plattformen (auch bewegte) + Hindernisse. */
  rebuildSolids() { this.solids = this.platformObjs.filter(p => p.active).concat(this.obstacleSolids); }
  /** Größe aus den Fähigkeiten ableiten (shrink/grow …): Faktoren aus ABILITY_SCALES multiplizieren sich; Vergrößern nur mit Platz. */
  applySize() {
    let scale = 1; for (const [ab, f] of Object.entries(ABILITY_SCALES)) if (this.abilities.has(ab)) scale *= f;
    this.player.setScale(scale, this.solids);
  }
  /** Zustand des Bosskampfs für das HUD (null = kein aktiver Boss): Name und Lebensleiste. */
  bossState() {
    const b = this.enemies.find(e => e.isBoss && e.engaged && !e.dead) || (this.boss && !this.boss.dead && this.boss.engaged ? this.boss : null);
    return b ? { name: b.D.name || b.D.label, hp: Math.max(0, b.hp), maxHp: b.maxHp } : null;
  }
  /** Projektil erzeugen (Heldi oder Gegner) – Typ und Werte kommen aus der Projektil-Definition. */
  spawnProjectile(def, o) { this.projectiles.push(new Projectile(def, o)); }
  /** Plattformen bewegen/aktualisieren und die Kollisionsliste neu aufbauen. */
  updatePlatforms(dt) { this.platformObjs.forEach(pl => { pl.dx = 0; pl.dy = 0; pl.update(dt, this); }); this.rebuildSolids(); }
  /**
   * Projektile bewegen und Kollisionen auflösen (nur nach Teams – kein Sonderfall für einzelne Projektile):
   *  - an festen Objekten (Wände/Plattformen, nicht oneWay) und am Boden enden alle Projektile
   *  - team 'player': trifft Gegner (Lebenspunkte -= damage), hat NIE Kollision mit Heldi
   *  - team 'enemy':  trifft Heldi (Schaden, Rückstoß, Unverwundbarkeit), nie andere Gegner
   */
  updateProjectiles(dt) {
    const p = this.player, hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    for (const pr of this.projectiles) {
      pr.update(dt, this); if (pr.dead) continue;
      if (pr.y + pr.h >= this.groundY || this.solids.some(s => !s.oneWay && hit(pr, s))) { pr.dead = true; if (pr.def.onHit) pr.def.onHit(pr, null, this); continue; }
      if (pr.team === 'player') {
        for (const e of this.enemies) {
          if (e.dead || !hit(pr, e)) continue;
          if (e.hurt(pr.def.damage)) { this.score += e.dead ? 30 : 10; if (e.dead) this.emit('enemyDefeated', { enemy: e }); if (pr.def.onHit) pr.def.onHit(pr, e, this); if (!pr.def.pierce) { pr.dead = true; break; } }
        }
      } else if (hit(pr, p)) {
        if (this.hitT <= 0) this.damage(pr.def.damage, pr.x + pr.w / 2);
        if (pr.def.onHit) pr.def.onHit(pr, p, this); pr.dead = true;
      }
    }
    this.projectiles = this.projectiles.filter(x => !x.dead);
  }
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
  /**
   * Kamera-Zielposition: Heldi in der Bildmitte + Blickversatz `lookX` in die TATSÄCHLICHE Bewegungsrichtung (kleiner Versatz: Heldi bleibt bei ~40–60 %).
   * An den Levelgrenzen wird geklemmt (Heldi darf dort von der Mitte abweichen). Vertikal: folgt bei hohen Welten (unverändert).
   */
  camTarget() {
    const p = this.player, H = this.H;
    const tx = Math.max(0, Math.min(Math.max(0, this.world - this.viewW), p.x + p.w / 2 + this.lookX - this.viewW / 2));
    const ty = H <= this.viewH ? -(this.viewH - H)                      // niedrige Welt: unten ausgerichtet
      : Math.max(0, Math.min(H - this.viewH, p.y + p.h / 2 - this.viewH * CC.anchorY + Math.max(-60, Math.min(120, p.vy * CC.lookDown))));
    return { tx, ty };
  }
  lookDistance() { return Math.min(CC.lookAheadDistance, this.viewW * CC.lookAheadMax); }   // auf schmalen Bildschirmen weniger Versatz
  /** Kamera sofort an die Zielposition setzen (Levelstart, Respawn): Heldi steht → Bildmitte, kein Blickversatz. */
  snapCamera() { this.lookX = 0; this.camPrevX = this.player.x; this.stillT = CC.stopDelay; this.moveDir = 0; const t = this.camTarget(); this.camX = t.tx; this.camY = t.ty; }
  /**
   * Weiches Folgen (alle Glättungen bildratenunabhängig). Horizontal:
   *  1. tatsächliche Geschwindigkeit messen (nicht die gedrückte Taste); unter stopThreshold für stopDelay s = Stillstand
   *  2. Stillstand → Blickversatz sanft → 0 (returnToCenterSmoothing); Bewegung → Versatz in Bewegungsrichtung (lookSmoothing);
   *     Richtungswechsel → directionChangeSmoothing; Zielen (aimingStabilization) → Versatz sanft zur Mitte, NIE abhängig von der Zielrichtung
   *  3. Kameraposition folgt dem Ziel (followSmoothing)
   */
  updateCamera(dt) {
    const p = this.player, f = s => 1 - Math.pow(1 - s, dt * 60);
    const v = (p.x - this.camPrevX) / dt; this.camPrevX = p.x;
    if (Math.abs(v) < CC.stopThreshold) this.stillT += dt; else { this.stillT = 0; this.moveDir = Math.sign(v); }
    const aim = this.input.magicAim, aiming = CC.aimingStabilization && !!aim && aim.state === 'aiming';
    const target = !aiming && this.stillT < CC.stopDelay ? this.moveDir * this.lookDistance() : 0;
    const k = target === 0 ? (aiming ? CC.aimSmoothing : CC.returnToCenterSmoothing)
      : (this.lookX !== 0 && Math.sign(this.lookX) !== Math.sign(target)) ? CC.directionChangeSmoothing : CC.lookSmoothing;
    // Beim Zielen läuft die Spielzeit langsamer (MAGIC_CONFIG.aimTimeScale): das Abbremsen des Blickversatzes rechnet deshalb in ECHTZEIT, sonst wirkt es kaum
    const fa = s => 1 - Math.pow(1 - s, dt * 60 / MG.aimTimeScale);
    this.lookX += (target - this.lookX) * (target === 0 && aiming ? fa(k) : f(k));
    const t = this.camTarget();
    this.camX += (t.tx - this.camX) * f(aiming ? CC.followSmoothing * 0.5 : CC.followSmoothing);   // beim Zielen: Kamerabewegung sanft abgebremst
    this.camY += (t.ty - this.camY) * f(CC.smoothingY);
  }
  loop(now, id) {
    if (!this.running || id !== this.loopId) return;
    const aim = this.input.magicAim, ts = aim && aim.state === 'aiming' ? MG.aimTimeScale : 1;     // beim Zielen läuft die Zeit langsamer
    const frame = Math.min((now - this.last) / 1000, W.maxFrameTime) * ts; this.last = now;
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
    if (this.spellMgr) this.spellMgr.update(dt);                                  // Countdown/Zustandswechsel (steht bei Pause still)
    this.applyEffects(dt);
    if (this.spell) for (const sd of this.sandItems) if (!sd.got && sd.hits(p)) { sd.got = true; this.sand += SC.sandValue; }
    if (this.spellMgr) {
      if (this.input.consumeActivate && this.input.consumeActivate()) this.spellMgr.activateSpell();               // R / Schütteln: NUR die Verwandlung aktivieren
      const rel = this.input.consumeMagic ? this.input.consumeMagic() : null; if (rel) this.spellMgr.handleRelease(rel);   // Slingshot: aktive Fähigkeit ausführen
    }
    // Umgebung: Wasser verlangt eine FÄHIGKEIT (zone.requires, Standard 'underwater') – Engine kennt keine Zaubernamen
    const zone = this.waterAt(p), swim = !!zone && p.hasAbility(zone.requires || 'underwater');
    const env = { mode: !zone ? 'air' : swim ? 'swim' : 'float', zone, held: !!this.input.jumpHeld };
    this.envWatch(dt, env);
    if (this.input.consumeJump()) p.jump(this.mods, env);
    this.updatePlatforms(dt); this.applySize();
    const gnd = p.ground; if (gnd && gnd.active && (gnd.dx || gnd.dy)) { p.x += gnd.dx; p.y += gnd.dy; }          // bewegte Plattform trägt Heldi mit
    p.update(dt, this.input.direction, this.solids, this.world, this.mods, env);   // Wände/Plattformen blockieren nur
    if (p.ground && p.ground.onStand) p.ground.onStand(p, this, dt);               // z. B. zerbrechliche Plattform startet ihren Timer
    this.hitT = Math.max(0, this.hitT - dt); this.cd = Math.max(0, this.cd - dt);
    // Gegner: eigenes Verhalten; Stomp (von oben) verletzt den Gegner, sonst Schaden an Heldi
    for (const e of this.enemies) {
      e.update(dt, this);
      if (e.dead || !e.hits(p)) continue;
      if (e.stompable && p.vy > 0 && p.y + p.h - p.vy * dt <= e.y + 12) { if (e.hurt(1)) { p.vy = -420; this.score += e.dead ? 30 : 10; if (e.dead) this.emit('enemyDefeated', { enemy: e }); } }
      else if (e.damage > 0) this.damage(e.damage, e.x + e.w / 2);
    }
    this.enemies = this.enemies.filter(e => !e.dead);
    this.updateProjectiles(dt);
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
    this.platformObjs.filter(pl => pl.active).forEach(pl => pl.draw(ctx));
    this.checkpoints.forEach(c => { ctx.globalAlpha = c.on ? 1 : 0.5; if (c === this.lastSave.cp) { ctx.shadowColor = '#fff176'; ctx.shadowBlur = 25; } c.draw(ctx); ctx.shadowBlur = 0; ctx.globalAlpha = 1; });   // aktiver Checkpoint leuchtet
    this.obstacles.forEach(o => o.draw(ctx)); this.hazards.forEach(h => h.draw(ctx)); this.npc.draw(ctx); this.mission.draw(ctx, this, this.m);
    this.enemies.forEach(e => e.draw(ctx)); this.projectiles.forEach(pr => pr.draw(ctx)); this.sandItems.filter(si => !si.got).forEach(si => si.draw(ctx));
    if (this.hitT > 0) ctx.globalAlpha = Math.floor(this.hitT * 10) % 2 ? 0.3 : 1;                // Blinken in der Unverwundbarkeit
    if (this.spellMgr && this.spellMgr.isActive) { ctx.shadowColor = this.spell.color; ctx.shadowBlur = 30; }           // Zauber-Aura (Farbe aus der Definition)
    p.draw(ctx); ctx.shadowBlur = 0;
    if (this.spellMgr && this.spellMgr.isActive) { ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.fillText(this.spell.icon, p.x + p.w / 2, p.y - 6); ctx.textAlign = 'left'; }
    this.drawWater(ctx, cam, camY);
    const aim = this.input.magicAim; if (aim && this.spellMgr && this.spellMgr.ability && aim.state === 'aiming') this.drawAim(ctx, aim);   // Effektvorschau in der Welt
    ctx.restore(); ctx.globalAlpha = 1;
    if (aim && this.spellMgr && this.spellMgr.ability) this.drawPull(ctx, aim);                                                            // Zugband auf dem Bildschirm
  }
  /** Zielvorschau: Richtung/Stärke aus dem Zug (Wirkung zeigt ENTGEGEN), die Vorschau zeichnet die Fähigkeit selbst. */
  drawAim(ctx, aim) {
    const len = Math.hypot(aim.dx, aim.dy), m = this.spellMgr.ability;
    if (len >= MG.minPull) m.preview(ctx, { x: aim.dx / len, y: aim.dy / len }, Math.min(1, len / MG.maxPull));
  }
  /** Bildschirm-Overlay: Startpunkt, Zugband und Endpunkt (Finger/Maus) – wie das Gummiband bei Angry Birds. */
  drawPull(ctx, aim) {
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(aim.ax, aim.ay); ctx.lineTo(aim.x, aim.y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(aim.ax, aim.ay, 16, 0, 7); ctx.fill();                  // Startpunkt
    ctx.fillStyle = this.spell.color; ctx.beginPath(); ctx.arc(aim.x, aim.y, 12, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); // Endpunkt
    ctx.restore();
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
