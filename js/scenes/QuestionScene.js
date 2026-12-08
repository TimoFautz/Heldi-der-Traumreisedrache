/**
 * QuestionScene.js – Zweck: GENERISCHE Lernfrage aus step.question
 * { question, answers[], correctAnswer (Index), explanation?, shuffle? }. Antworten werden gemischt
 * (außer shuffle:false). Falsche Antworten werden gesperrt; ctx.data.correct = beim ersten Versuch richtig.
 */
import { Scene } from './Scene.js';
export class QuestionScene extends Scene {
  build(el) { el.innerHTML = `<div class="screen"><h2>Rätsel</h2><p class="question"></p><div class="answers"></div><p class="feedback"></p></div>`; }
  start() {
    const Q = this.step.question, q = s => this.el.querySelector(s); let mistake = false;
    let list = Q.answers.map((text, i) => ({ text, ok: i === Q.correctAnswer }));
    if (Q.shuffle !== false) list = list.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    q('.question').textContent = Q.question;
    list.forEach(a => {
      const b = document.createElement('button'); b.textContent = a.text;
      b.onclick = () => {
        if (a.ok) {
          this.ctx.data.correct = !mistake; q('.feedback').textContent = Q.explanation || '🎉 Richtig!';
          this.el.querySelectorAll('button').forEach(x => x.disabled = true);
          this.timer = setTimeout(() => this.finish(), Q.explanation ? 2200 : 1100);
        } else { mistake = true; b.disabled = true; q('.feedback').textContent = 'Fast! Probier es nochmal.'; }
      };
      q('.answers').appendChild(b);
    });
  }
  async exit() { clearTimeout(this.timer); await super.exit(); }
}
