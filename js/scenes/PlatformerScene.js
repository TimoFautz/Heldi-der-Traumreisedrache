/**
 * PlatformerScene.js – Zweck: GENERISCHES Jump-and-Run. Die Mission (adventure.level.mission → missions.js)
 * liefert HUD-Texte und entscheidet, wann sie erfüllt ist (game.complete()). Die Spielwelt existiert nur in dieser Szene.
 */
import { Scene } from './Scene.js';
import { Game } from '../game.js';
import { Input } from '../input.js';

export class PlatformerScene extends Scene {
  build(el) {
    el.innerHTML = `<canvas class="world"></canvas>
      <div class="hearts"></div>
      <div class="hud"><span class="count"></span><span class="mission"></span><button class="pause">⏸</button></div>
      <div class="spellhud hidden"><div class="sand"></div><div class="sname"></div><small class="shint"></small><button class="cast hidden">✨ Zauber</button></div>
      <div class="pad hidden"><button data-dir="-1">◀</button><button data-dir="1">▶</button></div><div class="bossbar hidden"><div class="bn"></div><div class="bt"><i></i></div></div>
      <div class="banner hidden"></div>
      <button class="atk hidden" aria-label="Angriff">🔥</button>
      <section class="screen pause hidden"><h2>Pause</h2><button class="resume">Weiter</button><button class="restart secondary">Level neu starten</button><button class="secondary quit">Zum Menü</button></section>`;
  }
  async start() {
    const { input, sensors, save, adventure } = this.ctx, q = s => this.el.querySelector(s);
    input.useTilt = save.settings.tilt;
    const tiltOk = Input.isTouch && save.settings.tilt ? await sensors.waitForData(800) : false;   // Neigung oder Fallback-Buttons
    if (this.dead) return;
    if (Input.isTouch && !tiltOk) { q('.pad').classList.remove('hidden'); input.attachPad(q('.pad')); }
    this.game = new Game(q('.world'), input, { onHud: g => this.hud(g), onComplete: g => this.complete(g), onHint: t => this.hint(t) });
    this.onResize = () => this.game.resize(); window.addEventListener('resize', this.onResize);
    q('.pause').onclick = () => { this.game.setPaused(true); q('.screen.pause').classList.remove('hidden'); };
    q('.resume').onclick = () => { this.game.setPaused(false); q('.screen.pause').classList.add('hidden'); };
    q('.restart').onclick = () => { q('.screen.pause').classList.add('hidden'); this.game.start(adventure); };   // Level ganz neu beginnen (nur freiwillig im Pause-Menü)
    q('.quit').onclick = () => this.finish({ quit: true });
    q('.atk').onpointerdown = e => { e.preventDefault(); input.attackQueued = true; };                 // Angriffsbutton (Handy)
    q('.cast').onclick = () => { input.spellQueued = true; };          // Fallback-Button (Handy ohne Bewegungssensor)
    this.showCast = Input.isTouch && !sensors.motionOk;
    this.game.start(adventure);
  }
  hud(g) {
    this.el.querySelector('.hearts').textContent = '❤️'.repeat(g.hp) + '🖤'.repeat(g.maxHp - g.hp);
    const h = g.mission.hud(g, g.m), m = this.el.querySelector('.mission');
    this.el.querySelector('.atk').classList.toggle('hidden', !(Input.isTouch && g.mods.weapon));   // Angriffsbutton nur mit Waffen-Zauber
    const bs = g.bossState(), bb = this.el.querySelector('.bossbar');       // Bosskampf: Name + Lebensleiste live
    bb.classList.toggle('hidden', !bs);
    if (bs) { bb.querySelector('.bn').textContent = bs.name; bb.querySelector('.bt i').style.width = (100 * bs.hp / bs.maxHp) + '%'; }
    const sp = g.spellState(), box = this.el.querySelector('.spellhud');   // Zauberanzeige nur, wenn das Abenteuer einen Zauber hat
    box.classList.toggle('hidden', !sp);
    if (sp) {
      // Traumsand: x / Kosten · Bereit · Aktiv · Aufladen erforderlich – dazu der Zauber des Levels (Name/Icon aus der Zauberdefinition)
      const st = { charging: `✨ ${sp.sand} / ${sp.spell.cost}`, ready: '✨ Bereit', active: '✨ Aktiv', recharge: '✨ Aufladen erforderlich' }[sp.status];
      const hint = { charging: `Noch ${Math.max(0, sp.spell.cost - sp.sand)} ✨ sammeln`, ready: Input.isTouch ? 'Gerät schütteln!' : 'Taste R!', active: `⏳ ${sp.remaining.toFixed(1)} s` + (sp.weapon ? (Input.isTouch ? ' · Angriffsbutton' : ' · F = Angriff') : ''), recharge: 'Neuer Traumsand erscheint gleich …' }[sp.status];
      this.el.querySelector('.sand').textContent = st;
      this.el.querySelector('.sname').textContent = `${sp.spell.icon} ${sp.spell.name}`;
      this.el.querySelector('.shint').textContent = hint;
      this.el.querySelector('.cast').classList.toggle('hidden', !(this.showCast && sp.ready));
    }
    this.el.querySelector('.count').textContent = h.count; m.textContent = h.text; m.classList.toggle('go', !!h.go);
  }
  hint(text) {                                              // Hinweisbanner, Spiel läuft weiter
    const b = this.el.querySelector('.banner'); b.textContent = text; b.classList.remove('hidden');
    clearTimeout(this.bt); this.bt = setTimeout(() => b.classList.add('hidden'), 2000);
  }
  complete(g) { this.ctx.data.score = g.score; this.game.stop(); this.finish({ done: true }); }
  async exit() {
    clearTimeout(this.bt); window.removeEventListener('resize', this.onResize);
    if (this.game) this.game.stop(); this.ctx.input.detachPad(); await super.exit();
  }
}
