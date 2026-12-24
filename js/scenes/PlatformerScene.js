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
      <div class="spellhud hidden"><div class="sand"></div><div class="sname"></div><small class="shint"></small><button class="act hidden">✨ Aktivieren</button></div>
      <div class="pad hidden"><button data-dir="-1">◀</button><button data-dir="1">▶</button></div><div class="bossbar hidden"><div class="bn"></div><div class="bt"><i></i></div></div>
      <div class="banner hidden"></div>
      <section class="screen pause hidden"><h2>Pause</h2><button class="resume">Weiter</button><button class="restart secondary">Level neu starten</button><button class="secondary quit">Zum Menü</button></section>`;
  }
  async start() {
    const { input, sensors, save, adventure } = this.ctx, q = s => this.el.querySelector(s);
    input.useTilt = save.settings.tilt;
    const tiltOk = Input.isTouch && save.settings.tilt ? await sensors.waitForData(800) : false;   // Neigung oder Fallback-Buttons
    if (this.dead) return;
    if (Input.isTouch && !tiltOk) { q('.pad').classList.remove('hidden'); input.attachPad(q('.pad')); }
    this.showAct = Input.isTouch && !sensors.motionOk;                                         // nur Handys ohne Schütteln bekommen einen Aktivieren-Button
    q('.act').onclick = () => { input.activateQueued = true; };
    this.game = new Game(q('.world'), input, { onHud: g => this.hud(g), onComplete: g => this.complete(g), onHint: t => this.hint(t) });
    this.onResize = () => this.game.resize(); window.addEventListener('resize', this.onResize);
    q('.pause').onclick = () => { this.game.setPaused(true); q('.screen.pause').classList.remove('hidden'); };
    q('.resume').onclick = () => { this.game.setPaused(false); q('.screen.pause').classList.add('hidden'); };
    q('.restart').onclick = () => { q('.screen.pause').classList.add('hidden'); this.game.start(adventure); };   // Level ganz neu beginnen (nur freiwillig im Pause-Menü)
    q('.quit').onclick = () => this.finish({ quit: true });
    this.game.start(adventure);
  }
  hud(g) {
    this.el.querySelector('.hearts').textContent = '❤️'.repeat(g.hp) + '🖤'.repeat(g.maxHp - g.hp);
    const h = g.mission.hud(g, g.m), m = this.el.querySelector('.mission');
    const bs = g.bossState(), bb = this.el.querySelector('.bossbar');       // Bosskampf: Name + Lebensleiste live
    bb.classList.toggle('hidden', !bs);
    if (bs) { bb.querySelector('.bn').textContent = bs.name; bb.querySelector('.bt i').style.width = (100 * bs.hp / bs.maxHp) + '%'; }
    const sp = g.spellState(), box = this.el.querySelector('.spellhud');   // Zauberanzeige nur, wenn das Abenteuer einen Zauber hat
    box.classList.toggle('hidden', !sp);
    if (sp) {
      // Zustand der Verwandlung (SpellManager): CHARGING · READY · ACTIVE · EXPIRED – Name/Icon kommen aus der Zauberdefinition
      const how = Input.isTouch ? 'Gerät schütteln' : 'R drücken', aim = Input.isTouch ? 'Finger ziehen & loslassen' : 'Maus ziehen & loslassen';
      const t = Math.min(sp.sand, sp.cost), n = sp.spell.name;
      const L = {
        charging: [`✨ Traumsand: ${t}/${sp.cost}`, `${sp.spell.icon} ${n}: Aufladen`, sp.recharge ? 'Neuer Traumsand erscheint gleich …' : `Noch ${sp.cost - t} ✨ sammeln`],
        ready:    [`✨ Traumsand: ${t}/${sp.cost}`, `${sp.spell.icon} ${n}: Bereit`, `Hinweis: ${how}`],
        active:   [`✨ ${n} aktiv`, `${sp.spell.icon} ⏳ ${sp.remaining.toFixed(1)} s`, sp.hasActive ? aim : ''],
        expired:  ['✨ Zauber beendet', `${sp.spell.icon} ${n}`, 'Erneut Traumsand sammeln']
      }[sp.state];
      this.el.querySelector('.sand').textContent = L[0]; this.el.querySelector('.sname').textContent = L[1]; this.el.querySelector('.shint').textContent = L[2];
      this.el.querySelector('.act').classList.toggle('hidden', !(this.showAct && sp.state === 'ready'));   // Ersatz fürs Schütteln, falls das Gerät keinen Bewegungssensor hat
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
