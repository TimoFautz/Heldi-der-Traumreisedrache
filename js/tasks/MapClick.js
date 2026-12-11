/**
 * MapClick.js – Aufgabentyp "mapClick" (Länder, Kontinente, Regionen, Reiseziele): Auf einer vereinfachten Karte das Ziel antippen.
 * Daten: { type, prompt, map: 'europe', target: 'france', explanation? } – Karten und Regionen stehen in tasks/maps.js.
 * Falsch getippt: Heldi nennt, was das war ("Das ist Spanien. Such weiter!"). Richtig: Region leuchtet, Name erscheint.
 */
import { Task } from './Task.js';
import { MAPS } from './maps.js';
const NS = 'http://www.w3.org/2000/svg';
export class MapClick extends Task {
  static validate(d) {
    const m = MAPS[d.map];
    if (!d.prompt) return 'prompt fehlt';
    if (!m) return `map "${d.map}" unbekannt (vorhanden: ${Object.keys(MAPS).join(', ')})`;
    return m.regions[d.target] ? null : `target "${d.target}" nicht auf der Karte (${Object.keys(m.regions).join(', ')})`;
  }
  static answerText(d) { const r = MAPS[d.map] && MAPS[d.map].regions[d.target]; return r ? r.label : null; }
  /** @returns {boolean} ist die getippte Region das Ziel? */
  static isCorrect(d, regionId) { return regionId === d.target; }
  mount(ui, done) {
    const d = this.def, map = MAPS[d.map];
    ui.body.innerHTML = `<p class="prompt"></p><svg class="map" viewBox="${map.viewBox}" role="img" aria-label="${map.name}"></svg>`;
    ui.body.querySelector('.prompt').textContent = d.prompt;
    const svg = ui.body.querySelector('svg'); svg.style.background = map.sea;
    Object.entries(map.regions).forEach(([id, r]) => {
      const p = document.createElementNS(NS, 'polygon'); p.setAttribute('points', r.points); p.setAttribute('fill', r.color); p.setAttribute('class', 'region'); p.dataset.id = id;
      p.addEventListener('click', () => {
        if (this.locked) return; this.attempts++;
        if (MapClick.isCorrect(d, id)) {
          this.locked = true; p.classList.add('right');
          const nums = r.points.split(' ').map(s => s.split(',').map(Number)), cx = nums.reduce((a, n) => a + n[0], 0) / nums.length, cy = nums.reduce((a, n) => a + n[1], 0) / nums.length;
          const t = document.createElementNS(NS, 'text'); t.setAttribute('x', cx); t.setAttribute('y', cy); t.setAttribute('class', 'maplabel'); t.textContent = r.label; svg.appendChild(t);
          ui.feedback(d.explanation || `Genau! Das ist ${r.label}.`, 'ok'); this.solved(done, 2200);
        } else { p.classList.remove('wrong'); void p.getBoundingClientRect(); p.classList.add('wrong'); ui.feedback(`Das ist ${r.label}. Such weiter!`, 'bad'); }
      });
      svg.appendChild(p);
    });
  }
}
