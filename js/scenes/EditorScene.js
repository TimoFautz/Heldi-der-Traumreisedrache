/**
 * EditorScene.js – Zweck: Integrierter Level-Editor (nur für den Entwickler, per Passwort erreichbar).
 * Generisch: Werkzeuge kommen aus editor/objectTypes.js, Missionsarten aus missions.js, Zauber aus spells.js,
 * Warnungen aus editor/checks.js. Ergebnis der Szene: { action: 'test' | 'close', model } (main.js startet den Test).
 * Bedienung: Werkzeug wählen -> Klick setzt Objekt (rastet auf 32 px ein); ✋ Auswahl: Klick wählt, ziehen verschiebt;
 * Rechtsklick entfernt. Rechts: Level-, Missions- und Objekt-Eigenschaften und Warnungen.
 */
import { Scene } from './Scene.js';
import { OBJECT_TYPES as T, sizeOf } from '../editor/objectTypes.js';
import { newModel, makeObject, modelFromAdventure, exportJs, defaultMission, groundYOf } from '../editor/levelModel.js';
import { checkLevel } from '../editor/checks.js';
import { MISSIONS } from '../missions.js';
import { SPELLS } from '../spells.js';
import { ADVENTURES } from '../adventures/index.js';
import { EDITOR_CONFIG as E } from '../config.js';

const box = o => ({ x: o.x, y: o.y, ...sizeOf(o) });
/** Eingabefeld passend zum Feldtyp (text/number/checkbox/select; options darf eine Funktion sein). */
const inputFor = (f, v) => f.type === 'select' ? `<select data-p="${f.key}">${(typeof f.options === 'function' ? f.options() : f.options).map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>`
  : f.type === 'checkbox' ? `<input type="checkbox" data-p="${f.key}" ${v ? 'checked' : ''}>` : `<input type="${f.type === 'path' ? 'text' : f.type}" data-p="${f.key}" value="${v ?? ''}">`;
const field = (label, input) => `<label class="ed-f"><span>${label}</span>${input}</label>`;

export class EditorScene extends Scene {
  build(el) {
    el.innerHTML = `<div class="ed">
      <header class="ed-top"><strong>🛠️ Heldi-Editor</strong>
        <button class="b-test">▶ Level testen</button><button class="b-exp">📤 Level exportieren</button>
        <select class="s-load"><option value="">📂 Abenteuer laden…</option>${ADVENTURES.map((a, i) => `<option value="${i}">${a.title}</option>`).join('')}</select>
        <label>Zoom <select class="s-zoom"><option>0.25</option><option selected>0.5</option><option>0.75</option><option>1</option></select></label>
        <button class="b-close secondary">✖ Schließen</button></header>
      <nav class="ed-tools"></nav>
      <main class="ed-map"><div class="ed-scroll"><canvas></canvas></div><small class="ed-status"></small></main>
      <aside class="ed-side"><section class="ed-set"></section><section class="ed-prop"></section><section class="ed-warn"></section></aside>
      <div class="ed-export hidden"><div><p>Als <b class="x-file"></b> speichern, dann <code class="x-use"></code></p>
        <textarea readonly></textarea><div><button class="b-copy">Kopieren</button><button class="b-xclose secondary">Schließen</button></div></div></div></div>`;
  }
  start() {
    const q = s => this.el.querySelector(s), G = E.grid;
    this.model = this.step.model || newModel(); this.tool = 'select'; this.sel = null; this.zoom = 0.5; this.drag = null;
    const cv = this.cv = q('canvas'), ctx = this.c2 = cv.getContext('2d');
    // ---- Werkzeugleiste (aus dem Objekt-Register)
    const tools = q('.ed-tools');
    const mk = (id, icon, label) => { const b = document.createElement('button'); b.className = 'tool'; b.dataset.t = id; b.innerHTML = `${icon} <span>${label}</span>`;
      b.onclick = () => { this.tool = id; this.refreshTools(); }; tools.appendChild(b); };
    mk('select', '✋', 'Auswahl'); Object.entries(T).forEach(([id, t]) => mk(id, t.icon, t.label));
    this.refreshTools = () => tools.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.t === this.tool));
    // ---- Level-/Missionseinstellungen
    const renderSettings = () => {
      const m = this.model, M = MISSIONS[m.mission.type];
      q('.ed-set').innerHTML = `<h3>Level</h3>${field('ID (Dateiname)', `<input class="i-id" value="${m.id}">`)}
        ${field('Breite (px)', `<input type="number" class="i-w" step="${G}" value="${m.width}">`)}${field('Höhe (px)', `<input type="number" class="i-h" step="${G}" value="${m.height}">`)}
        ${field('Bodenfarbe', `<input type="color" class="i-gc" value="${m.groundColor}">`)}
        ${field('Lebenspunkte (HP)', `<input type="number" class="i-hp" min="1" max="10" value="${m.maxHp}">`)}
        ${field('Aufladung (Sand)', `<input class="i-rc" value="${m.recharge}" title="z. B. sandRespawn,enemySand">`)}
        ${field('Zauber', `<select class="i-spell"><option value="">Kein Zauber</option>${Object.values(SPELLS).map(s => `<option value="${s.id}" ${m.spell === s.id ? 'selected' : ''}>${s.icon} ${s.name}</option>`).join('')}</select>`)}
        <h3>Mission</h3>${field('Missionsart', `<select class="i-mt">${Object.entries(MISSIONS).map(([k, v]) => `<option value="${k}" ${k === m.mission.type ? 'selected' : ''}>${v.label || k}</option>`).join('')}</select>`)}
        ${M.fields.map(f => field(f.label, f.type === 'select' ? `<select data-m="${f.key}">${(typeof f.options === 'function' ? f.options() : f.options).map(o => `<option ${m.mission[f.key] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`
          : f.type === 'checkbox' ? `<input type="checkbox" data-m="${f.key}" ${m.mission[f.key] ? 'checked' : ''}>` : `<input type="${f.type}" data-m="${f.key}" value="${m.mission[f.key] ?? ''}">`)).join('')}`;
      const on = (s, fn) => q(s).onchange = fn;
      on('.i-id', e => { m.id = e.target.value.trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'level'; this.update(); });
      on('.i-w', e => { m.width = Math.max(640, +e.target.value || 640); this.update(true); }); on('.i-h', e => { m.height = Math.max(450, +e.target.value || 450); this.update(true); });
      on('.i-hp', e => { m.maxHp = Math.max(1, Math.min(10, +e.target.value || 5)); this.update(); });
      on('.i-rc', e => { m.recharge = e.target.value.trim() || 'sandRespawn'; this.update(); });
      on('.i-gc', e => { m.groundColor = e.target.value; this.update(); });
      on('.i-spell', e => { m.spell = e.target.value || null; this.update(); });
      on('.i-mt', e => { m.mission = defaultMission(e.target.value); renderSettings(); this.update(); });
      q('.ed-set').querySelectorAll('[data-m]').forEach(i => i.onchange = () => {
        m.mission[i.dataset.m] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? +i.value : i.value; this.update(); });
    };
    // ---- Objekt-Eigenschaften
    const renderProps = () => {
      const o = this.sel, p = q('.ed-prop');
      if (!o) { p.innerHTML = '<h3>Objekt</h3><small>Nichts ausgewählt.</small>'; return; }
      const t = T[o.type], num = k => field(k, `<input type="number" data-p="${k}" value="${o[k]}">`);
      p.innerHTML = `<h3>${t.icon} ${t.label}</h3>${num('x')}${num('y')}${t.resizable ? num('w') + num('h') : ''}
        ${(t.extra || []).filter(f => !f.showIf || f.showIf(o)).map(f => field(f.label, inputFor(f, o[f.key]))).join('')}<button class="b-del secondary">Löschen</button>`;
      p.querySelectorAll('[data-p]').forEach(i => i.onchange = () => { o[i.dataset.p] = i.type === 'number' ? +i.value : i.type === 'checkbox' ? i.checked : i.value; if (i.tagName === 'SELECT') renderProps(); this.update(); });   // Auswahl (z. B. Plattformtyp) ändert die sichtbaren Felder
      p.querySelector('.b-del').onclick = () => { this.remove(o); };
    };
    this.renderSettings = renderSettings; this.renderProps = renderProps;
    // ---- Zeichnen & Prüfen
    this.update = (resize) => { if (resize) this.resizeCanvas(); this.draw(); q('.ed-warn').innerHTML = '<h3>Prüfung</h3>' + (checkLevel(this.model).map(w => `<p class="w">${w}</p>`).join('') || '<p class="ok">Keine Warnungen ✔</p>'); };
    this.resizeCanvas = () => { cv.width = this.model.width * this.zoom; cv.height = this.model.height * this.zoom; };
    this.draw = () => {
      const m = this.model, z = this.zoom, gy = groundYOf(m);
      ctx.setTransform(z, 0, 0, z, 0, 0); ctx.fillStyle = '#cfe8ff'; ctx.fillRect(0, 0, m.width, m.height);
      ctx.fillStyle = '#7cb342'; ctx.fillRect(0, gy, m.width, m.height - gy);
      ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1 / z; ctx.beginPath();
      for (let x = 0; x <= m.width; x += G) { ctx.moveTo(x, 0); ctx.lineTo(x, m.height); } for (let y = 0; y <= m.height; y += G) { ctx.moveTo(0, y); ctx.lineTo(m.width, y); } ctx.stroke();
      m.objects.forEach(o => { const b = box(o), t = T[o.type]; ctx.fillStyle = t.colorOf ? t.colorOf(o) : t.color; ctx.globalAlpha = t.alpha ?? .85; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.globalAlpha = 1;
        ctx.font = `${Math.min(b.w, b.h, 40)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(t.icon, b.x + b.w / 2, b.y + b.h / 2);
        if (o.type === 'enemy') { ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3 / z; ctx.beginPath(); ctx.moveTo(o.x, o.y + b.h + 4); ctx.lineTo(o.x + (o.range || 0), o.y + b.h + 4); ctx.stroke(); }
        if (o === this.sel) { ctx.strokeStyle = '#2962ff'; ctx.lineWidth = 3 / z; ctx.strokeRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4); } });
    };
    // ---- Maus: setzen / auswählen / ziehen / entfernen
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.zoom, y: (e.clientY - r.top) / this.zoom }; };
    const hit = p => [...this.model.objects].reverse().find(o => { const b = box(o); return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; });
    this.remove = o => { this.model.objects = this.model.objects.filter(x => x !== o); if (this.sel === o) this.sel = null; renderProps(); this.update(); };
    cv.oncontextmenu = e => { e.preventDefault(); const o = hit(pos(e)); if (o) this.remove(o); };
    cv.onmousedown = e => {
      if (e.button !== 0) return; const p = pos(e), snap = v => Math.floor(v / G) * G;
      if (this.tool === 'select') { this.sel = hit(p) || null; if (this.sel) this.drag = { dx: p.x - this.sel.x, dy: p.y - this.sel.y }; renderProps(); return this.update(); }
      const t = T[this.tool], gx = snap(p.x), gy = snap(p.y), o = makeObject(this.model, this.tool, gx, gy);
      if (t.anchor !== 'tl') o.y = gy + G - sizeOf(o).h;                   // Objekt steht unten auf der Rasterzelle
      if (t.single) this.model.objects = this.model.objects.filter(x => x.type !== this.tool);
      this.model.objects.push(o); this.sel = o; renderProps(); this.update();
    };
    cv.onmousemove = e => { const p = pos(e); q('.ed-status').textContent = `x ${Math.round(p.x)} · y ${Math.round(p.y)} · Zelle ${Math.floor(p.x / G)}/${Math.floor(p.y / G)}`;
      if (!this.drag || !this.sel) return; const t = T[this.sel.type], h = sizeOf(this.sel).h;
      this.sel.x = Math.round((p.x - this.drag.dx) / G) * G; this.sel.y = t.anchor === 'tl' ? Math.round((p.y - this.drag.dy) / G) * G : Math.round((p.y - this.drag.dy + h) / G) * G - h; renderProps(); this.update(); };
    window.addEventListener('mouseup', this.onUp = () => { this.drag = null; });
    // ---- Kopfzeile
    q('.s-zoom').onchange = e => { this.zoom = +e.target.value; this.update(true); };
    q('.s-load').onchange = e => { if (e.target.value === '') return; this.model = modelFromAdventure(ADVENTURES[+e.target.value]); this.sel = null; renderSettings(); renderProps(); this.update(true); e.target.value = ''; };
    q('.b-test').onclick = () => this.finish({ action: 'test', model: this.model });
    q('.b-close').onclick = () => this.finish({ action: 'close', model: this.model });
    q('.b-exp').onclick = () => { const x = exportJs(this.model); q('textarea').value = x.code; q('.x-file').textContent = x.file;
      q('.x-use').textContent = `in js/adventures/index.js:  import { ${x.name} } from '../levels/${this.model.id}.level.js';  →  { id: '${this.model.id}', story: …Story, level: ${x.name} }`; q('.ed-export').classList.remove('hidden'); q('textarea').select(); };
    q('.b-xclose').onclick = () => q('.ed-export').classList.add('hidden');
    q('.b-copy').onclick = async e => { const ta = q('textarea'); ta.select(); try { await navigator.clipboard.writeText(ta.value); } catch { document.execCommand('copy'); } e.target.textContent = 'Kopiert ✔'; setTimeout(() => { e.target.textContent = 'Kopieren'; }, 1500); };
    this.refreshTools(); renderSettings(); renderProps(); this.update(true);
  }
  async exit() { window.removeEventListener('mouseup', this.onUp); await super.exit(); }
}
