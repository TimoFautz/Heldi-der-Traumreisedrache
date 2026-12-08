/**
 * CutsceneScene.js – Zweck: GENERISCHE Zwischenanimation (Flug/Rückflug) aus step.cutscene
 * {title, emoji, color, media} und optionalen Erklär-Dialogzeilen step.lines (Heldi erzählt während des Flugs).
 * Ohne media: Platzhalterbild; mit media: Video (Schleife, wenn Dialogzeilen vorhanden).
 * Ende: nach der letzten Zeile (Tipp) oder per "Weiter"; ohne Zeilen automatisch nach 4 s (Video: bei Videoende).
 */
import { Scene } from './Scene.js';
import { DialogueBox, dialogueHtml } from '../dialogueBox.js';
import { portraitKey } from '../story.js';

export class CutsceneScene extends Scene {
  build(el) {
    el.innerHTML = `<div class="screen"><h2 class="ttl"></h2><canvas class="cut" width="480" height="270"></canvas>
      <video class="cut hidden" playsinline></video><button class="skip">Weiter ▶</button></div>${dialogueHtml}`;
  }
  start() {
    const { cutscene: s, lines = [] } = this.step, q = x => this.el.querySelector(x), v = q('video'), c = q('canvas');
    q('.ttl').textContent = s.title; q('.skip').onclick = () => this.finish();
    if (s.media) {
      c.classList.add('hidden'); v.classList.remove('hidden'); v.src = s.media; v.loop = lines.length > 0;
      if (!lines.length) v.onended = v.onerror = () => this.finish();
      v.play().catch(() => { if (!lines.length) this.finish(); });
    } else {
      const x = c.getContext('2d'); x.fillStyle = s.color; x.fillRect(0, 0, 480, 270);
      x.font = '90px serif'; x.textAlign = 'center'; x.fillText(s.emoji, 240, 150);
      x.fillStyle = '#fff'; x.font = '22px sans-serif'; x.fillText('Platzhalter', 240, 230);
      if (!lines.length) this.timer = setTimeout(() => this.finish(), 4000);
    }
    if (lines.length) {                                     // Erklärungen als Sprechblase über der Animation
      this.box = new DialogueBox(this.el, lines, sp => portraitKey(this.ctx.adventure, sp), { onEnd: () => this.finish() });
      this.box.start();
    } else q('.dialog').classList.add('hidden');
  }
  async exit() {
    clearTimeout(this.timer); if (this.box) this.box.stopAudio();
    const v = this.el.querySelector('video'); if (v) v.pause(); await super.exit();
  }
}
