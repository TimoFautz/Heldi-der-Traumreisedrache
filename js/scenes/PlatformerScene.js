/**
 * PlatformerScene.js – Zweck: Das Jump-and-Run. Die Spielwelt (Game, Canvas, HUD) existiert NUR in dieser Szene
 * und wird beim Verlassen vollständig abgebaut. Ende: 5/5 Käse UND Händler erneut berührt (kein Automatismus).
 */
import { Scene } from './Scene.js';
import { Game } from '../game.js';
import { Input } from '../input.js';

export class PlatformerScene extends Scene {
  build(el) {
    el.innerHTML = `<canvas class="world"></canvas>
      <div class="hud"><span>🧀 <b class="c">0</b>/<b class="t">5</b></span><span class="mission"></span><button class="pause">⏸</button></div>
      <div class="pad hidden"><button data-dir="-1">◀</button><button data-dir="1">▶</button></div><div class="banner hidden"></div>
      <section class="screen hidden"><h2>Pause</h2><button class="resume">Weiter</button><button class="secondary quit">Zum Menü</button></section>`;
  }
  async start() {
    const { input, sensors, save, level } = this.ctx, q = s => this.el.querySelector(s);
    input.useTilt = save.settings.tilt;
    // Neigung nur, wenn Handy + aktiviert + echte Messwerte; sonst (Handy) Fallback-Buttons
    const tiltOk = Input.isTouch && save.settings.tilt ? await sensors.waitForData(800) : false;
    if (this.dead) return;
    if (Input.isTouch && !tiltOk) { q('.pad').classList.remove('hidden'); input.attachPad(q('.pad')); }
    this.game = new Game(q('.world'), input, { onHud: g => this.hud(g), onMerchant: g => this.merchant(g) });
    this.onResize = () => this.game.resize(); window.addEventListener('resize', this.onResize);
    q('.pause').onclick = () => { this.game.setPaused(true); q('.screen').classList.remove('hidden'); };
    q('.resume').onclick = () => { this.game.setPaused(false); q('.screen').classList.add('hidden'); };
    q('.quit').onclick = () => this.finish({ quit: true });
    this.game.start(level);
  }
  hud(g) {
    const m = this.el.querySelector('.mission');
    this.el.querySelector('.c').textContent = g.cheese; this.el.querySelector('.t').textContent = g.total;
    const all = g.cheese >= g.total;
    m.textContent = all ? 'Gehe zurück zum Händler!' : `Sammle ${g.total} Käse (${g.cheese}/${g.total})`; m.classList.toggle('go', all);
  }
  merchant(g) {
    if (g.cheese < g.total) {                              // noch nicht fertig -> kurzer Hinweis, Spiel läuft weiter
      const b = this.el.querySelector('.banner'); b.textContent = `Mir fehlen noch ${g.total - g.cheese} Käse!`; b.classList.remove('hidden');
      clearTimeout(this.bt); this.bt = setTimeout(() => b.classList.add('hidden'), 2000); return;
    }
    this.ctx.data.score = g.score; this.game.stop(); this.finish({ done: true });
  }
  async exit() {
    clearTimeout(this.bt); window.removeEventListener('resize', this.onResize);
    if (this.game) this.game.stop(); this.ctx.input.detachPad(); await super.exit();
  }
}
