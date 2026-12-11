/**
 * NumberInput.js – Aufgabentyp "numberInput" (Mathematik): Das Kind rechnet selbst und tippt die Lösung ein.
 * Daten: { type, prompt, facts?: [{ label, value }], answer: Zahl, maxDigits?: 3, explanation? }
 * Keine Auswahl, keine Hinweise: Bei falscher Eingabe wird nur das Feld geleert (kein "zu groß/zu klein").
 * Eingabe: großes Zahlenfeld (7 8 9 / 4 5 6 / 1 2 3 / 0 ← OK) oder Tastatur (Ziffern, Rücktaste, Enter).
 */
import { Task } from './Task.js';
export class NumberInput extends Task {
  static validate(d) { return d.prompt && Number.isFinite(d.answer) ? null : 'prompt und answer (Zahl) nötig'; }
  /** @returns {boolean} ist die eingegebene Ziffernfolge die richtige Zahl? */
  static isCorrect(d, text) { return text !== '' && Number(text) === d.answer; }
  mount(ui, done) {
    const d = this.def, max = d.maxDigits || 3; let val = '';
    const facts = (d.facts || []).map(f => `<div class="fact"><span>${f.label}:</span> <b>${f.value}</b></div>`).join('');
    ui.body.innerHTML = `<p class="prompt"></p><div class="num-wrap"><div class="num-left"><div class="facts">${facts}</div><div class="numdisplay" aria-live="polite"></div></div>
      <div class="keypad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '←', 'OK'].map(k => `<button data-k="${k}" class="key ${k === 'OK' ? 'okkey' : ''}">${k}</button>`).join('')}</div></div>`;
    ui.body.querySelector('.prompt').textContent = d.prompt;
    const disp = ui.body.querySelector('.numdisplay'), draw = () => { disp.textContent = val === '' ? 'Antwort' : val; disp.classList.toggle('empty', val === ''); };
    const press = k => {
      if (this.locked) return;
      if (k === '←') val = val.slice(0, -1);
      else if (k === 'OK') {
        if (val === '') { this.shake(disp); return; }
        this.attempts++;
        if (NumberInput.isCorrect(d, val)) { this.locked = true; disp.classList.add('right'); ui.feedback(d.explanation || '🎉 Richtig!', 'ok'); this.solved(done, d.explanation ? 2400 : 1200); }
        else { this.shake(disp); ui.feedback('Fast! Rechne nochmal.', 'bad'); val = ''; }   // kein Hinweis auf die Lösung
      } else if (val.length < max) val = val === '0' ? k : val + k;
      draw();
    };
    ui.body.querySelectorAll('.key').forEach(b => { b.onclick = () => press(b.dataset.k); });
    this.onKey = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('←'); else if (e.key === 'Enter') press('OK'); };
    document.addEventListener('keydown', this.onKey); draw();
  }
  shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  destroy() { document.removeEventListener('keydown', this.onKey); super.destroy(); }
}
