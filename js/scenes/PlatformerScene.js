/**
 * PlatformerScene.js – Zweck: GENERISCHES Jump-and-Run. Ziel, Item, NPC, Anzahl kommen aus adventure.level;
 * der Missionstyp (levels.js → MISSIONS) bestimmt HUD-Texte und wann das Ziel erreicht ist.
 * Die Spielwelt existiert nur in dieser Szene. Ende: Mission erfüllt UND NPC erneut berührt.
 */
import { Scene } from './Scene.js';
import { Game } from '../game.js';
import { Input } from '../input.js';
import { MISSIONS } from '../levels.js';

export class PlatformerScene extends Scene {
  build(el) {
    el.innerHTML = `<canvas class="world"></canvas>
      <div class="hud"><span><i class="ic"></i> <b class="c">0</b>/<b class="t">0</b></span><span class="mission"></span><button class="pause">⏸</button></div>
      <div class="pad hidden"><button data-dir="-1">◀</button><button data-dir="1">▶</button></div><div class="banner hidden"></div>
      <section class="screen hidden"><h2>Pause</h2><button class="resume">Weiter</button><button class="secondary quit">Zum Menü</button></section>`;
  }
  async start() {
    const { input, sensors, save, adventure } = this.ctx, q = s => this.el.querySelector(s);
    this.lv = adventure.level; this.mission = MISSIONS[this.lv.missionType];
    q('.ic').textContent = this.lv.icon || '⭐';
    input.useTilt = save.settings.tilt;
    const tiltOk = Input.isTouch && save.settings.tilt ? await sensors.waitForData(800) : false;   // Neigung oder Fallback-Buttons
    if (this.dead) return;
    if (Input.isTouch && !tiltOk) { q('.pad').classList.remove('hidden'); input.attachPad(q('.pad')); }
    this.game = new Game(q('.world'), input, { onHud: g => this.hud(g), onNpc: g => this.npc(g) });
    this.onResize = () => this.game.resize(); window.addEventListener('resize', this.onResize);
    q('.pause').onclick = () => { this.game.setPaused(true); q('.screen').classList.remove('hidden'); };
    q('.resume').onclick = () => { this.game.setPaused(false); q('.screen').classList.add('hidden'); };
    q('.quit').onclick = () => this.finish({ quit: true });
    this.game.start(adventure);
  }
  hud(g) {
    const m = this.el.querySelector('.mission'), done = this.mission.done(g);
    this.el.querySelector('.c').textContent = g.collected; this.el.querySelector('.t').textContent = g.total;
    m.textContent = done ? this.mission.doneText(g, this.lv) : this.mission.progressText(g, this.lv); m.classList.toggle('go', done);
  }
  npc(g) {
    if (!this.mission.done(g)) {                            // zu früh: nur Hinweis, Spiel läuft weiter
      const b = this.el.querySelector('.banner'); b.textContent = this.mission.hint(g, this.lv); b.classList.remove('hidden');
      clearTimeout(this.bt); this.bt = setTimeout(() => b.classList.add('hidden'), 2000); return;
    }
    this.ctx.data.score = g.score; this.game.stop(); this.finish({ done: true });
  }
  async exit() {
    clearTimeout(this.bt); window.removeEventListener('resize', this.onResize);
    if (this.game) this.game.stop(); this.ctx.input.detachPad(); await super.exit();
  }
}
