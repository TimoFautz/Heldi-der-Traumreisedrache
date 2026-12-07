/**
 * QuestionScene.js – Zweck: Lernaufgabe. Falsche Antworten werden gesperrt (Neuversuch möglich);
 * ctx.data.correct = beim ersten Versuch richtig? Szene endet erst nach der richtigen Antwort.
 */
import { Scene } from './Scene.js';
export class QuestionScene extends Scene {
  build(el) { el.innerHTML = `<div class="screen"><h2>Rätsel</h2><p class="question"></p><div class="answers"></div><p class="feedback"></p></div>`; }
  start() {
    const { task } = this.step, q = s => this.el.querySelector(s); let mistake = false;
    q('.question').textContent = task.text;
    task.answers.forEach(a => {
      const b = document.createElement('button'); b.textContent = a;
      b.onclick = () => {
        if (a === task.correct) {
          this.ctx.data.correct = !mistake; q('.feedback').textContent = '🎉 Richtig!';
          this.el.querySelectorAll('button').forEach(x => x.disabled = true);
          this.timer = setTimeout(() => this.finish(), 1100);
        } else { mistake = true; b.disabled = true; q('.feedback').textContent = 'Fast! Probier es nochmal.'; }
      };
      q('.answers').appendChild(b);
    });
  }
  async exit() { clearTimeout(this.timer); await super.exit(); }
}
