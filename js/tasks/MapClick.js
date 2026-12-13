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
    Object.entries({ sea: T.sea, border: T.border, bw: T.borderWidth, correct: T.correct, wrong: T.wrong, target: T.target, label: T.label, outline: T.labelOutline, plate: T.plate })
      .forEach(([k, v]) => svg.style.setProperty('--map-' + k, v));
    const regs = [...map.regions.values()].sort((a, b) => b.area - a.area), mapArea = vw * vh, els = new Map();
    regs.forEach(r => {                                      // große Länder zuerst, kleine liegen oben (besser antippbar)
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'region'); g.dataset.id = r.id; g.style.setProperty('--c', diff.colorful ? T.palette[hash(r.id) % T.palette.length] : T.neutral);
      r.shapes.forEach(sh => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', sh); g.appendChild(p); });
      svg.appendChild(g); els.set(r.id, g);
      g.addEventListener('click', () => this.tap(r, ui, done));
      g.addEventListener('pointerenter', () => { if (diff.labels !== 'none' && !this.locked) nameBox.textContent = diff.labels === 'tap' ? r.label : '\u00a0'; });
      g.addEventListener('pointerleave', () => { nameBox.innerHTML = '&nbsp;'; });
    });
    // Beschriftung: Schriftgröße in BILDSCHIRM-Pixeln (mind. labelMinPx), unabhängig von Kartengröße und Zoom → auf Smartphones gut lesbar
    const vbNow = () => svg.getAttribute('viewBox').split(' ').map(Number);
    const fontUnits = () => { const [, , w] = vbNow(), px = Math.max(svg.clientWidth || 360, 200); return Math.max(vw * M.labelFont * diff.fontScale * 0.4, M.labelMinPx * diff.fontScale * w / px); };
    const label = (r, cls = '') => {
      const f = fontUnits(), w = r.label.length * f * 0.6 + f * 0.7, h = f * 1.25, g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'maplabel ' + cls);
      if (M.labelStyle === 'plate') { const rc = document.createElementNS(NS, 'rect'); rc.setAttribute('x', r.cx - w / 2); rc.setAttribute('y', r.cy - h / 2); rc.setAttribute('width', w); rc.setAttribute('height', h); rc.setAttribute('rx', f * 0.3); g.appendChild(rc); }
      const t = document.createElementNS(NS, 'text'); t.setAttribute('x', r.cx); t.setAttribute('y', r.cy); t.setAttribute('font-size', f); t.setAttribute('stroke-width', M.labelStyle === 'plate' ? 0 : f * 0.2); t.textContent = r.label; g.appendChild(t);
      g.dataset.w = w; g.dataset.h = h; svg.appendChild(g); return g;
    };
    this.label = label; this.els = els; this.svg = svg; this.map = map; this.target = target; this.diff = diff; this.nameBox = nameBox;
    /** Dauer-Namen (easy): Ziel zuerst, dann große Länder; nur Länder im sichtbaren Ausschnitt; überlappende Namen rücken auf oder entfallen. Wird bei Zoom/Resize neu berechnet. */
    this.layoutLabels = () => {
      if (diff.labels !== 'always') return;
      svg.querySelectorAll('.maplabel.perm').forEach(n => n.remove());
      const [x, y, w, h] = vbNow(), placed = [], order = [target, ...regs.filter(r => r !== target)], f = fontUnits(), zoomed = w < vw * 0.99;
      order.forEach(r => {
        if (r !== target && !zoomed && r.mainArea / mapArea < M.labelMinArea) return;
        if (r.cx < x || r.cx > x + w || r.cy < y || r.cy > y + h) return;
        const bw = r.label.length * f * 0.6 + f * 0.7, bh = f * 1.25;
        for (const off of [0, 1.3 * f, -1.3 * f]) {
          const cy = r.cy + off, b = { x0: r.cx - bw / 2, x1: r.cx + bw / 2, y0: cy - bh / 2, y1: cy + bh / 2 };
          if (placed.some(p => b.x0 < p.x1 && b.x1 > p.x0 && b.y0 < p.y1 && b.y1 > p.y0)) continue;
          placed.push(b); label({ ...r, cy }, 'perm'); return;
        }
      });
    };
    this.layoutLabels();
    this.onResize = () => this.layoutLabels(); window.addEventListener('resize', this.onResize);
    this.initZoom(svg, ui.body.querySelector('.mapctl'), map.viewBox);
    if (d.preview) {                                         // Ziel leuchtet auf, Name erscheint – dann startet die Aufgabe
      this.locked = true; els.get(d.target).classList.add('target'); const t = label(target, 'temp');
      ui.feedback(d.previewText || `Das ist ${target.labelArt}!`, 'ok');
      this.timers.push(setTimeout(() => { this.locked = false; els.get(d.target).classList.remove('target'); if (!t.classList.contains('perm')) t.remove(); this.layoutLabels && this.layoutLabels(); ui.feedback('', ''); }, M.previewMs));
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
    let [x, y, w, h] = vb0; const apply = () => { svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); this.layoutLabels(); };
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
  destroy() { this.dead = true; if (this.onResize) window.removeEventListener('resize', this.onResize); super.destroy(); }
}
