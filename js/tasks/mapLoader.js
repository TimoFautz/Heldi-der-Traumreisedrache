/**
 * mapLoader.js – Zweck: lädt SVG-Karten (amCharts-Format) DYNAMISCH aus assets/maps/ und liest die Länder automatisch aus.
 * Die SVG ist die einzige Quelle für Ländergrenzen: jedes Land = Element mit `id` (ISO-Code) und `data-name` (Name).
 * Es stehen keine Länderlisten oder -formen im JavaScript. Deutsche Namen kommen aus assets/maps/names.de.json (reine Daten).
 * Zusätzlich berechnet dieses Modul aus den Pfaden Mittelpunkt und Größe jedes Landes (für Beschriftung und Richtungshinweise).
 */
import { MAP_CONFIG as M } from '../config.js';

const cache = new Map();
let namesPromise = null;

/** Zerlegt Pfaddaten (M/L/H/V/C/S/Q/T/A/Z, absolut oder relativ) in Teilpfade aus Punkten (Kurven werden über ihre Endpunkte angenähert). */
export function subpaths(d) {
  const t = d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [], subs = []; let i = 0, cmd = 'M', x = 0, y = 0, sx = 0, sy = 0, cur = null;
  const n = () => parseFloat(t[i++]), put = (X, Y) => { if (!cur) { cur = [[x, y]]; subs.push(cur); } x = X; y = Y; cur.push([x, y]); };
  while (i < t.length) {
    if (/[A-Za-z]/.test(t[i])) cmd = t[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ax = rel ? x : 0, ay = rel ? y : 0;
    if (C === 'Z') { if (cur) put(sx, sy); cur = null; x = sx; y = sy; continue; }
    if (C === 'M') { const X = n() + ax, Y = n() + ay; cur = [[X, Y]]; subs.push(cur); x = sx = X; y = sy = Y; cmd = rel ? 'l' : 'L'; continue; }
    if (C === 'L' || C === 'T') { put(n() + ax, n() + ay); continue; }
    if (C === 'H') { put(n() + ax, y); continue; }
    if (C === 'V') { put(x, n() + ay); continue; }
    const skip = { C: 4, S: 2, Q: 2, A: 5 }[C]; for (let k = 0; k < skip; k++) n();   // Kontrollpunkte/Radien überspringen
    put(n() + ax, n() + ay);
  }
  return subs;
}
const ringArea = p => { let a = 0, cx = 0, cy = 0; for (let i = 0; i < p.length - 1; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1], f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f; } return { a: Math.abs(a / 2), cx: a ? cx / (3 * a) : p[0][0], cy: a ? cy / (3 * a) : p[0][1] }; };

/** Region aus ihren Formen: größter Teilpfad = "Festland" (Mittelpunkt, Fläche). */
function geometry(shapes) {
  let best = null, total = 0;
  shapes.forEach(sh => subpaths(sh).forEach(p => { if (p.length < 3) return; const r = ringArea(p); total += r.a; if (!best || r.a > best.a) best = r; }));
  return best ? { cx: best.cx, cy: best.cy, area: total, mainArea: best.a } : { cx: 0, cy: 0, area: 0, mainArea: 0 };
}
/** @returns {Promise<Object<string,string>>} ISO-Code -> deutscher Name (leer, wenn die Datei fehlt) */
function loadNames() {
  if (!namesPromise) namesPromise = fetch(M.dir + M.names).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
  return namesPromise;
}
async function parse(file) {
  const res = await fetch(M.dir + file);
  if (!res.ok) throw new Error(`Karte "${file}" nicht gefunden (${M.dir}${file})`);
  const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml'), root = doc.documentElement, names = await loadNames();
  if (!root || root.nodeName.toLowerCase() !== 'svg') throw new Error(`"${file}" ist keine gültige SVG-Datei`);
  const vb = (root.getAttribute('viewBox') || `0 0 ${parseFloat(root.getAttribute('width')) || 1000} ${parseFloat(root.getAttribute('height')) || 800}`).split(/[\s,]+/).map(Number);
  const regions = new Map();
  doc.querySelectorAll('[id][data-name]').forEach(el => {                 // jedes Land: id + data-name (Pfad ODER Gruppe mit Pfaden)
    const shapes = (/^(path|polygon)$/i.test(el.nodeName) ? [el] : [...el.querySelectorAll('path,polygon')]).map(s =>
      s.getAttribute('d') || 'M' + s.getAttribute('points').trim().split(/[\s,]+/).reduce((a, v, i) => a + (i % 2 ? ',' + v + 'L' : v), '').replace(/L$/, '') + 'Z');
    if (!shapes.length) return;
    const id = el.getAttribute('id'), raw = names[id] || el.getAttribute('data-name'), g = geometry(shapes);
    regions.set(id, { id, name: el.getAttribute('data-name'), label: raw.replace(/^(der|die|das) /, ''), labelArt: raw, shapes, ...g });
  });
  if (!regions.size) throw new Error(`"${file}" enthält keine Länder (Elemente mit id und data-name)`);
  return { file, viewBox: vb, regions, title: root.getAttribute('data-title') || file };
}
/** @returns {Promise<{file,viewBox:number[],regions:Map,title:string}>} (zwischengespeichert; bei Fehler wird neu versucht) */
export function loadMap(file) {
  if (!cache.has(file)) cache.set(file, parse(file).catch(e => { cache.delete(file); throw e; }));
  return cache.get(file);
}
/**
 * Himmelsrichtung, in der `to` von `from` aus liegt (Karte = Norden oben): 'nördlich', 'nordöstlich', 'östlich' …
 * Hilft beim Lernen: "Das ist Spanien. Frankreich liegt nordöstlich davon."
 */
export function direction(from, to) {
  const ang = Math.atan2(-(to.cy - from.cy), to.cx - from.cx) * 180 / Math.PI;
  return ['östlich', 'nordöstlich', 'nördlich', 'nordwestlich', 'westlich', 'südwestlich', 'südlich', 'südöstlich'][((Math.round(ang / 45) % 8) + 8) % 8];
}
