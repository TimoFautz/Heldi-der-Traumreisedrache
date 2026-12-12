#!/usr/bin/env node
/**
 * geojson2svg.mjs – Entwickler-Werkzeug (nicht Teil des Spiels): wandelt amCharts-Geodaten (GeoJSON in einer .js-Datei,
 * z. B. aus `npm i @amcharts/amcharts4-geodata`) in eine SVG-Karte um, im amCharts-SVG-Format:
 *   <path id="FR" data-name="France" d="…"/>   (id = ISO-Code, data-name = englischer Name)
 * Aufruf:  node tools/geojson2svg.mjs <geodata.js> <out.svg> [--bbox lonMin,latMin,lonMax,latMax] [--proj mercator|miller]
 *                                      [--width 1000] [--skip AQ,SJ] [--title "Europa"]
 * Die Spiel-Engine liest später NUR die SVG-Datei (keine Länderformen im JavaScript).
 */
import fs from 'fs';
const args = process.argv.slice(2), [src, out] = args;
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
if (!src || !out) { console.error('Aufruf: node tools/geojson2svg.mjs <geodata.js> <out.svg> [--bbox …] [--proj …] [--width …] [--skip …] [--title …]'); process.exit(1); }
const text = fs.readFileSync(src, 'utf8'), geo = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
const skip = new Set((opt('skip', '') || '').split(',').filter(Boolean)), proj = opt('proj', 'mercator'), W = Number(opt('width', 1000));
// Ausschnitt: explizit oder automatisch (alle Features)
let bbox = opt('bbox', null)?.split(',').map(Number);
const rings = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;   // Liste von Polygonen (je Liste von Ringen)
if (!bbox) { bbox = [180, 90, -180, -90]; geo.features.forEach(f => { if (skip.has(f.properties.id)) return; rings(f).forEach(p => p[0].forEach(([x, y]) => { bbox = [Math.min(bbox[0], x), Math.min(bbox[1], y), Math.max(bbox[2], x), Math.max(bbox[3], y)]; })); }); }
const [x0, y0, x1, y1] = bbox, rad = d => d * Math.PI / 180;
const P = { mercator: lat => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2)), miller: lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * rad(lat))) }[proj];
const ox = rad(x0), oy = P(y1), scale = W / (rad(x1) - rad(x0)), H = Math.round((P(y1) - P(y0)) * scale);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mx = (x1 - x0) * 0.15, my = (y1 - y0) * 0.15;
const pt = ([lon, lat]) => { const X = (rad(clamp(lon, x0 - mx, x1 + mx)) - ox) * scale, Y = (oy - P(clamp(lat, Math.max(y0 - my, -80), Math.min(y1 + my, 84)))) * scale; return `${Math.round(X * 10) / 10},${Math.round(Y * 10) / 10}`; };
const hits = ring => { const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]); return Math.max(...xs) >= x0 && Math.min(...xs) <= x1 && Math.max(...ys) >= y0 && Math.min(...ys) <= y1; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const paths = [];
for (const f of geo.features) {
  const { id, name } = f.properties; if (!id || skip.has(id)) continue;
  const d = rings(f).filter(p => hits(p[0])).map(p => p.map(r => 'M' + r.map(pt).join('L') + 'Z').join('')).join('');
  if (d) paths.push(`    <path id="${esc(id)}" data-name="${esc(name)}" d="${d}"/>`);
}
const title = opt('title', out.replace(/^.*\//, '').replace(/\.svg$/, ''));
fs.writeFileSync(out, `<?xml version="1.0" encoding="UTF-8"?>
<!-- Kartendaten: amCharts Geodata (https://www.amcharts.com) – siehe assets/maps/LICENSE-amcharts.txt. Erzeugt mit tools/geojson2svg.mjs -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" data-title="${esc(title)}">
  <g id="countries">
${paths.join('\n')}
  </g>
</svg>
`);
console.log(`${out}: ${paths.length} Länder, ${W}x${H}, ${Math.round(fs.statSync(out).size / 1024)} KB`);
