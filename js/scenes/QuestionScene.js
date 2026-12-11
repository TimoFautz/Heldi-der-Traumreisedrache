/**
 * QuestionScene.js – Zweck: GENERISCHE Lernszene. Liest ein Lernereignis aus der Story (step.event = { phase, type, … })
 * und lässt den passenden Aufgabentyp aus dem Register (tasks/) laufen. Keine Aufgabe, kein Ort ist hier fest verdrahtet.
 * Optional im Ereignis: title (Überschrift), say (Heldi spricht die Aufgabe an), speaker (Standard "Heldi").
 * Ergebnis wird in ctx.data.learning gesammelt: [{ type, firstTry, attempts }] (Belohnung in main.js).
 */
import { Scene } from './Scene.js';
import { Assets } from '../assets.js';
import { taskRegistry } from '../tasks/index.js';
import { portraitKey } from '../story.js';

export class QuestionScene extends Scene {
  build(el) {
    el.innerHTML = `<div class="screen task"><h2 class="t-title"></h2><div class="t-say hidden"><canvas width="72" height="72"></canvas><p></p></div><div class="t-body"></div><p class="feedback"></p></div>`;
  }
  start() {
    const ev = this.step.event, q = s => this.el.querySelector(s), Cls = taskRegistry.get(ev.type);
    q('.t-title').textContent = ev.title || (ev.phase === 'beforeFlight' ? 'Reise-Rätsel' : 'Rätsel');
    if (ev.say) {                                              // Heldi (oder anderer Sprecher) stellt die Aufgabe vor
      const key = portraitKey(this.ctx.adventure, ev.speaker || 'Heldi'), c = q('.t-say canvas');
      q('.t-say').classList.remove('hidden'); q('.t-say p').textContent = ev.say; if (key) Assets.draw(c.getContext('2d'), key, 4, 4, 64, 64);
    }
    const fb = q('.feedback');
    this.task = new Cls(ev, this.ctx);
    this.task.mount({ body: q('.t-body'), feedback: (text, kind) => { fb.textContent = text; fb.className = 'feedback ' + (kind || ''); } },
      res => { this.ctx.data.learning.push({ type: ev.type, firstTry: res.firstTry, attempts: res.attempts }); this.finish(res); });
  }
  async exit() { if (this.task) this.task.destroy(); await super.exit(); }
}
