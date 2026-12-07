/**
 * DialogueScene.js – Zweck: Bilderbuch-Dialog mit Bühne (Hintergrund + Figuren) und Sprechblase.
 * Audio: hat eine Zeile `audio`, wird es abgespielt, sonst nur Text. Hooks für Lippenanimation:
 * Events 'dialog:line' / 'dialog:end' auf document. Tippen = nächste Zeile; nach der letzten endet die Szene.
 */
import { Scene } from './Scene.js';
import { Assets } from '../assets.js';
const PORTRAIT = { Heldi: 'heldi', Jonah: 'jonah', 'Händler': 'merchant', Boggart: 'boggart' };

export class DialogueScene extends Scene {
  build(el) {
    el.innerHTML = `<canvas class="stage"></canvas><div class="dialog"><div class="dialog-box">
      <canvas class="portrait" width="72" height="72"></canvas><div><strong class="spk"></strong><p class="txt"></p><small>Tippen zum Weiterlesen</small></div></div></div>`;
  }
  start() {
    const { bg, lines } = this.step, q = s => this.el.querySelector(s);
    const stage = q('.stage'), sx = stage.getContext('2d'), pctx = q('.portrait').getContext('2d');
    let actors = [], i = 0, audio = null, last = performance.now();
    const frame = now => {                              // Bühne zeichnen (eigene Schleife, endet in exit())
      if (this.dead) return;
      const dt = (now - last) / 1000; last = now;
      const d = devicePixelRatio || 1, w = stage.clientWidth, h = stage.clientHeight;
      if (stage.width !== Math.round(w * d)) { stage.width = Math.round(w * d); stage.height = Math.round(h * d); }
      sx.setTransform(d, 0, 0, d, 0, 0); Assets.drawBg(sx, bg.key, w, h, bg.color, bg.label);
      const s = Math.min(w, h * 1.2) * 0.22;
      for (const a of actors) { a.x += (a.vx || 0) * dt; Assets.draw(sx, a.key, a.x * w - s / 2, a.y * h - s / 2, s, s); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    this.stopAudio = () => { if (audio) audio.pause(); audio = null; };
    const next = () => {
      this.stopAudio();
      if (i >= lines.length) { document.dispatchEvent(new CustomEvent('dialog:end')); return this.finish(); }
      const line = lines[i++];
      if (line.actors) actors = line.actors.map(a => ({ ...a }));
      q('.spk').textContent = line.speaker; q('.txt').textContent = line.text;
      pctx.clearRect(0, 0, 72, 72); q('.portrait').style.visibility = PORTRAIT[line.speaker] ? 'visible' : 'hidden';
      if (PORTRAIT[line.speaker]) Assets.draw(pctx, PORTRAIT[line.speaker], 4, 4, 64, 64);
      if (line.audio) { audio = new Audio(line.audio); audio.play().catch(() => { audio = null; }); }
      document.dispatchEvent(new CustomEvent('dialog:line', { detail: { line, audio } }));
    };
    q('.dialog').onclick = next; next();
  }
  async exit() { if (this.stopAudio) this.stopAudio(); await super.exit(); }
}
