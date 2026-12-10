/**
 * DialogueScene.js – Zweck: GENERISCHER Bilderbuch-Dialog. Liest alles aus step + der Story des Abenteuers:
 * step.section ('room'|'destination') wählt den Hintergrund aus story.visuals, step.lines die Zeilen.
 * Standardfiguren: Kinderzimmer = Heldi + Jonah; Zielort = Heldi + Jonah + Figuren mit stage:'destination' (story.characters).
 * Pro Zeile optional: `add` (zusätzliche Figuren) oder `actors` (Bühne ersetzen).
 */
import { Scene } from './Scene.js';
import { Assets } from '../assets.js';
import { DialogueBox, dialogueHtml } from '../dialogueBox.js';
import { portraitKey } from '../story.js';

export class DialogueScene extends Scene {
  build(el) { el.innerHTML = `<canvas class="stage"></canvas>${dialogueHtml}`; }
  start() {
    const adv = this.ctx.adventure, bg = adv.story.visuals[this.step.section], stage = this.el.querySelector('.stage'), sx = stage.getContext('2d');
    const base = this.step.section === 'room'
      ? [{ key: 'heldi', x: .78, y: .35 }, { key: 'jonah', x: .22, y: .5 }]
      : [{ key: 'heldi', x: .28, y: .4 }, { key: 'jonah', x: .12, y: .5 }, ...Object.values(adv.story.characters || {}).filter(c => c.stage === 'destination').map((c, i) => ({ key: c.key, x: .8 - i * .13, y: .45 }))];
    let actors = [], last = performance.now();
    const frame = now => {                                  // Bühne zeichnen (endet in exit())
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
    this.box = new DialogueBox(this.el, this.step.lines, sp => portraitKey(adv, sp), {
      onLine: line => { actors = (line.actors || [...base, ...(line.add || [])]).map(a => ({ ...a })); },
      onEnd: () => this.finish()
    });
    this.box.start();
  }
  async exit() { if (this.box) this.box.stopAudio(); await super.exit(); }
}
