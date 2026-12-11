/**
 * MultipleChoice.js – Aufgabentyp "multipleChoice" (Wissen, Geografie, Sachkunde, Sprache).
 * Daten: { type, prompt|question, answers:[…], correctAnswer: Index, explanation?, shuffle?: false, kind?: 'calculation' }
 * Antworten werden gemischt; richtig = grün mit ✔, falsch = rot (wackelt, gesperrt, nochmal versuchen).
 */
import { Task } from './Task.js';
export class MultipleChoice extends Task {
  static validate(d) {
    if (!(d.prompt || d.question)) return 'prompt (oder question) fehlt';
    if (!Array.isArray(d.answers) || d.answers.length < 2) return 'answers (mindestens 2) fehlt';
    return d.correctAnswer in d.answers ? null : 'correctAnswer muss ein gültiger Index in answers sein';
  }
  static answerText(d) { return d.kind === 'calculation' ? null : String(d.answers[d.correctAnswer]); }
  /** @returns {boolean} ist die gewählte Antwort (Index im Originalarray) richtig? */
  static isCorrect(d, index) { return index === d.correctAnswer; }
  mount(ui, done) {
    const d = this.def; let list = d.answers.map((text, i) => ({ text, i }));
    if (d.shuffle !== false) list = list.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    ui.body.innerHTML = `<p class="prompt"></p><div class="answers"></div>`;
    ui.body.querySelector('.prompt').textContent = d.prompt || d.question;
    const box = ui.body.querySelector('.answers');
    list.forEach(a => {
      const b = document.createElement('button'); b.className = 'ans'; b.textContent = a.text;
      b.onclick = () => {
        this.attempts++;
        if (MultipleChoice.isCorrect(d, a.i)) {
          b.classList.add('right'); b.textContent = '✔ ' + a.text; box.querySelectorAll('button').forEach(x => { x.disabled = true; });
          ui.feedback(d.explanation || '🎉 Richtig!', 'ok'); this.solved(done, d.explanation ? 2200 : 1200);
        } else { b.classList.add('wrong'); b.disabled = true; ui.feedback('Fast! Probier es nochmal.', 'bad'); }
      };
      box.appendChild(b);
    });
  }
}
