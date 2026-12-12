/**
 * MapClick.js – Aufgabentyp "mapClick" (Länder, Kontinente, Reiseziele): Auf einer Karte das Ziel antippen.
 * Daten: { type, prompt, map: 'europe.svg', target: 'FR', difficulty?: 'easy'|'medium'|'hard', preview?: true, previewText?, explanation? }
 * Karten sind SVG-Dateien in assets/maps/ (amCharts-Format: Elemente mit id + data-name) und werden dynamisch geladen (mapLoader.js).
 * Hier steht keine Länderliste und keine Landesform. Farben/Schwierigkeit: MAP_CONFIG in config.js.
 *   easy   Namen dauerhaft, große Schrift, bunte Länder      medium  Namen beim Antippen/Hover      hard  nur Formen
 * preview: Das Ziel leuchtet vor der Aufgabe kurz auf und zeigt seinen Namen (Vorwissen vermitteln), dann beginnt die Aufgabe.
 * Falsch: lehrreicher Hinweis ("Das ist Spanien. Frankreich liegt nordöstlich davon.").
 */
import { Task } from './Task.js';
import { loadMap, direction } from './mapLoader.js';
import { MAP_CONFIG as M } from '../config.js';
import { CREDITS } from '../credits.js';

const NS = 'http://www.w3.org/2000/svg';
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export class MapClick extends Task {
  static validate(d) {
    if (!d.prompt) return 'prompt fehlt';
    if (typeof d.map !== 'string' || !d.map.endsWith('.svg')) return 'map muss ein SVG-Dateiname sein (z. B. "europe.svg", Ordner assets/maps/)';
    if (typeof d.target !== 'string' || !d.target) return 'target (ID im SVG, z. B. "FR") fehlt';
    return !d.difficulty || M.difficulty[d.difficulty] ? null : `difficulty "${d.difficulty}" unbekannt (${Object.keys(M.difficulty).join(', ')})`;
  }
  /** Prüfung gegen die SVG-Datei: existiert sie, gibt es das Ziel, kommt der Name in der Geschichte vor? @returns {Promise<{errors:string[],warnings:string[]}>} */
  static async validateAsync(d, ctx = {}) {
    const out = { errors: [], warnings: [] };
    try {
      const map = await loadMap(d.map), r = map.regions.get(d.target);
      if (!r) out.errors.push(`target "${d.target}" nicht in ${d.map} (Beispiele: ${[...map.regions.keys()].slice(0, 8).join(', ')} …)`);
      else if (ctx.storyText && !ctx.storyText.includes(r.label.toLowerCase())) out.warnings.push(`"${r.label}" kommt in keinem Dialog vor – Aufgabe evtl. nicht aus der Geschichte ableitbar`);
    } catch (e) { out.errors.push(e.message); }
    return out;
  }
  /** @returns {boolean} ist die getippte Region das Ziel? */
  static isCorrect(d, regionId) { return regionId === d.target; }

  async mount(ui, done) {
    const d = this.def, diff = M.difficulty[d.difficulty || 'easy'], T = M.theme;
    ui.body.innerHTML = `<p class="prompt"></p><p class="maploading">Karte wird geladen …</p>`; ui.body.querySelector('.prompt').textContent = d.prompt;
    let map; try { map = await loadMap(d.map); if (!map.regions.has(d.target)) throw new Error(`Ziel "${d.target}" nicht in ${d.map}`); }
    catch (e) {                                              // Karte fehlt/defekt: nie blockieren – Überspringen anbieten
      console.error('[mapClick]', e.message); if (this.dead) return;
      ui.body.querySelector('.maploading').textContent = 'Die Karte konnte nicht geladen werden.';
      const b = document.createElement('button'); b.textContent = 'Weiter ▶'; b.onclick = () => done({ firstTry: false, attempts: 0 }); ui.body.appendChild(b); return;
    }
    if (this.dead) return;
    const target = map.regions.get(d.target), [vx, vy, vw, vh] = map.viewBox;
    ui.body.innerHTML = `<p class="prompt"></p><div class="mapname">&nbsp;</div><div class="mapwrap"><svg class="map" viewBox="${map.viewBox.join(' ')}" role="img" aria-label="${map.title}"></svg>
      <div class="mapctl"><button data-z="in" aria-label="Vergrößern">＋</button><button data-z="out" aria-label="Verkleinern">－</button><button data-z="reset" aria-label="Zurücksetzen">⟲</button></div></div>
      <small class="mapcredit">${CREDITS.filter(c => c.id === 'maps').map(c => `${c.title}: <a href="${c.url}" target="_blank" rel="noopener">${c.text}</a>`).join('')}</small>`;
    ui.body.querySelector('.prompt').textContent = d.prompt;
    const svg = ui.body.querySelector('svg'), nameBox = ui.body.querySelector('.mapname');
    // zentrale Farben (MAP_CONFIG.theme) als CSS-Variablen
    Object.entries({ sea: T.sea, border: T.border, bw: T.borderWidth, correct: T.correct, wrong: T.wrong, target: T.target, label: T.label, outline: T.labelOutline })
      .forEach(([k, v]) => svg.style.setProperty('--map-' + k, v));
    const regs = [...map.regions.values()].sort((a, b) => b.area - a.area), mapArea = vw * vh, fs = vw * M.labelFont * diff.fontScale, els = new Map();
    regs.forEach(r => {                                      // große Länder zuerst, kleine liegen oben (besser antippbar)
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'region'); g.dataset.id = r.id; g.style.setProperty('--c', diff.colorful ? T.palette[hash(r.id) % T.palette.length] : T.neutral);
      r.shapes.forEach(sh => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', sh); g.appendChild(p); });
      svg.appendChild(g); els.set(r.id, g);
      g.addEventListener('click', () => this.tap(r, ui, done));
      g.addEventListener('pointerenter', () => { if (diff.labels !== 'none' && !this.locked) nameBox.textContent = diff.labels === 'tap' ? r.label : '\u00a0'; });
      g.addEventListener('pointerleave', () => { nameBox.innerHTML = '&nbsp;'; });
    });
    const label = (r, cls = '') => { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', r.cx); t.setAttribute('y', r.cy); t.setAttribute('class', 'maplabel ' + cls);
      t.setAttribute('font-size', fs); t.setAttribute('stroke-width', fs * 0.2); t.textContent = r.label; svg.appendChild(t); return t; };
    this.label = label; this.els = els; this.svg = svg; this.map = map; this.target = target; this.diff = diff; this.nameBox = nameBox;
    if (diff.labels === 'always') {                          // Dauer-Namen: Ziel zuerst, dann große Länder; überlappende Namen rücken auf oder entfallen (Land bleibt antippbar)
      const placed = [], order = [target, ...regs.filter(r => r !== target)];
      order.forEach(r => {
        if (r !== target && r.mainArea / mapArea < M.labelMinArea) return;
        const bw = r.label.length * fs * 0.62 + fs * 0.3, bh = fs * 1.15;
        for (const off of [0, 1.2 * fs, -1.2 * fs]) {
          const cy = r.cy + off, b = { x0: r.cx - bw / 2, x1: r.cx + bw / 2, y0: cy - bh / 2, y1: cy + bh / 2 };
          if (placed.some(p => b.x0 < p.x1 && b.x1 > p.x0 && b.y0 < p.y1 && b.y1 > p.y0)) continue;
          placed.push(b); label({ ...r, cy }, 'perm'); return;
        }
      });
    }
    this.initZoom(svg, ui.body.querySelector('.mapctl'), map.viewBox);
    if (d.preview) {                                         // Ziel leuchtet auf, Name erscheint – dann startet die Aufgabe
      this.locked = true; els.get(d.target).classList.add('target'); const t = label(target, 'temp');
      ui.feedback(d.previewText || `Das ist ${target.labelArt}!`, 'ok');
      this.timers.push(setTimeout(() => { this.locked = false; els.get(d.target).classList.remove('target'); if (!t.classList.contains('perm')) t.remove(); ui.feedback('', ''); }, M.previewMs));
    }
  }
  tap(r, ui, done) {
    if (this.locked || this.moved) return;
    const d = this.def; this.attempts++;
    if (this.diff.labels === 'tap') this.nameBox.textContent = r.label;
    if (MapClick.isCorrect(d, r.id)) {
      this.locked = true; this.els.get(r.id).classList.add('right'); if (this.diff.labels !== 'always') this.label(r, 'temp');
      ui.feedback(d.explanation || `Genau! Das ist ${r.labelArt}.`, 'ok'); this.solved(done, 2400); return;
    }
    const g = this.els.get(r.id); g.classList.remove('wrong'); void g.getBoundingClientRect(); g.classList.add('wrong');
    if (this.diff.labels === 'tap') { const t = this.label(r, 'temp'); this.timers.push(setTimeout(() => t.remove(), 1800)); }
    ui.feedback(`Das ist ${r.labelArt}. ${this.target.label} liegt ${direction(r, this.target)} davon.`, 'bad');   // lehrreich statt nur "falsch"
  }
  /** Zoom (＋ − ⟲) und Verschieben (Ziehen) – damit auch kleine Länder auf dem Handy gut antippbar sind. */
  initZoom(svg, ctl, vb0) {
    let [x, y, w, h] = vb0; const apply = () => svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
    const zoom = f => { const cx = x + w / 2, cy = y + h / 2; w = Math.min(vb0[2], w * f); h = Math.min(vb0[3], h * f); x = Math.max(vb0[0], Math.min(vb0[0] + vb0[2] - w, cx - w / 2)); y = Math.max(vb0[1], Math.min(vb0[1] + vb0[3] - h, cy - h / 2)); apply(); };
    ctl.querySelector('[data-z=in]').onclick = () => zoom(0.65); ctl.querySelector('[data-z=out]').onclick = () => zoom(1.5);
    ctl.querySelector('[data-z=reset]').onclick = () => { [x, y, w, h] = vb0; apply(); };
    let drag = null; svg.addEventListener('pointerdown', e => { drag = { px: e.clientX, py: e.clientY, x, y }; this.moved = false; });
    svg.addEventListener('pointermove', e => {
      if (!drag || w >= vb0[2]) return; const r = svg.getBoundingClientRect(), dx = e.clientX - drag.px, dy = e.clientY - drag.py;
      if (Math.abs(dx) + Math.abs(dy) > 8) this.moved = true;
      if (this.moved) { x = Math.max(vb0[0], Math.min(vb0[0] + vb0[2] - w, drag.x - dx * w / r.width)); y = Math.max(vb0[1], Math.min(vb0[1] + vb0[3] - h, drag.y - dy * h / r.height)); apply(); }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => svg.addEventListener(ev, () => { drag = null; setTimeout(() => { this.moved = false; }, 0); }));
  }
  destroy() { this.dead = true; super.destroy(); }
}
