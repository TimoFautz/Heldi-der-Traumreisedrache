/**
 * CutsceneScene.js – Zweck: Zwischenanimation (Flug/Rückflug). Ohne `media` Platzhalterbild,
 * Ende per Tipp auf "Weiter" oder automatisch nach 4 s; mit `media` (Video) Ende bei Videoende.
 */
import { Scene } from './Scene.js';
import { CUTSCENES } from '../story.js';

export class CutsceneScene extends Scene {
  build(el) {
    el.innerHTML = `<div class="screen"><h2 class="ttl"></h2><canvas class="cut" width="480" height="270"></canvas>
      <video class="cut hidden" playsinline></video><button class="skip">Weiter ▶</button></div>`;
  }
  start() {
    const s = CUTSCENES[this.step.id], q = x => this.el.querySelector(x), v = q('video'), c = q('canvas');
    q('.ttl').textContent = s.title; q('.skip').onclick = () => this.finish();
    if (s.media) { c.classList.add('hidden'); v.classList.remove('hidden'); v.src = s.media; v.onended = v.onerror = () => this.finish(); v.play().catch(() => this.finish()); return; }
    const x = c.getContext('2d'); x.fillStyle = s.color; x.fillRect(0, 0, 480, 270);
    x.font = '90px serif'; x.textAlign = 'center'; x.fillText(s.emoji, 240, 150);
    x.fillStyle = '#fff'; x.font = '22px sans-serif'; x.fillText('Platzhalter', 240, 230);
    this.timer = setTimeout(() => this.finish(), 4000);
  }
  async exit() { clearTimeout(this.timer); const v = this.el.querySelector('video'); if (v) v.pause(); await super.exit(); }
}
