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
      <div class="hud"><span class="count"></span><span class="mission"></span><button class="pause">⏸</button></div>
      <div class="pad hidden"><button data-dir="-1">◀</button><button data-dir="1">▶</button></div><div class="banner hidden"></div>
      <section class="screen hidden"><h2>Pause</h2><button class="resume">Weiter</button><button class="secondary quit">Zum Menü</button></section>`;
  }
  async start() {
    const { input, sensors, save, adventure } = this.ctx, q = s => this.el.querySelector(s);
    input.useTilt = save.settings.tilt;
    const tiltOk = Input.isTouch && save.settings.tilt ? await sensors.waitForData(800) : false;   // Neigung oder Fallback-Buttons
    if (this.dead) return;
    if (Input.isTouch && !tiltOk) { q('.pad').classList.remove('hidden'); input.attachPad(q('.pad')); }
    this.game = new Game(q('.world'), input, { onHud: g => this.hud(g), onComplete: g => this.complete(g), onHint: t => this.hint(t) });
    this.onResize = () => this.game.resize(); window.addEventListener('resize', this.onResize);
    q('.pause').onclick = () => { this.game.setPaused(true); q('.screen').classList.remove('hidden'); };
    q('.resume').onclick = () => { this.game.setPaused(false); q('.screen').classList.add('hidden'); };
    q('.quit').onclick = () => this.finish({ quit: true });
    this.game.start(adventure);
  }
  hud(g) {
    const h = g.mission.hud(g, g.m), m = this.el.querySelector('.mission');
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
