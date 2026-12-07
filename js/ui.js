/**
 * ui.js – Zweck: Screens umschalten und DOM aktualisieren (keine Spiellogik).
 */
const $ = id => document.getElementById(id);
export class UI {
  constructor() { this.screens = ['menu', 'scene', 'task', 'pause', 'result']; }
  /** Zeigt genau einen Screen (null = nur Spielfeld + HUD). */
  show(name) {
    this.screens.forEach(s => $('screen-' + s).classList.toggle('hidden', s !== name));
    $('hud').classList.toggle('hidden', name !== null && name !== 'pause');
  }
  /** Richtungsbuttons nur als Fallback sichtbar */
  setPad(show) { $('pad').classList.toggle('hidden', !show); }
  updateHud(g) { $('hud-cheese').textContent = g.cheese; $('hud-total').textContent = g.total; $('hud-score').textContent = g.score; }
  renderMenu(save, levels, onPick) {
    $('menu-stats').textContent = `⭐ ${save.stars} · Punkte ${save.score} · Aufgaben richtig ${save.learning.correct}/${save.learning.total}`;
    const box = $('level-list'); box.innerHTML = '';
    levels.forEach(l => {
      const b = document.createElement('button'); b.textContent = l.name; b.disabled = l.id > save.unlockedLevel;
      b.addEventListener('click', () => onPick(l)); box.appendChild(b);
    });
  }
  renderTask(task, onAnswer) {
    $('task-story').textContent = task.story; $('task-question').textContent = task.question; $('task-feedback').textContent = '';
    const box = $('task-answers'); box.innerHTML = '';
    task.answers.forEach(a => {
      const b = document.createElement('button'); b.textContent = a;
      b.addEventListener('click', () => {
        const ok = a === task.correct;
        $('task-feedback').textContent = ok ? '🎉 Richtig!' : `Fast! Richtig wäre: ${task.correct}`;
        box.querySelectorAll('button').forEach(x => x.disabled = true);
        setTimeout(() => onAnswer(ok), 1300);
      }); box.appendChild(b);
    });
  }
  renderResult(title, text) { $('result-title').textContent = title; $('result-text').textContent = text; }
}
