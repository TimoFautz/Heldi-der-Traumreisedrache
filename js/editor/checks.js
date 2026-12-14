/**
 * checks.js – Zweck: Prüfungen für den Editor (generisch, kennt keine einzelnen Level).
 * Liefert Warnungen als Texte: fehlende Pflichtobjekte, Objekte in Plattformen/Boden/außerhalb, Missionsvorgaben,
 * Zauber/Traumsand-Konsistenz und eine Erreichbarkeits-Schätzung aus der aktuellen Sprungphysik (PLAYER_CONFIG).
 */
import { OBJECT_TYPES as T, sizeOf } from './objectTypes.js';
import { MISSIONS } from '../missions.js';
import { SPELLS, abilitiesOf } from '../spells.js';
import { enemyRegistry } from '../enemies/index.js';
import { PLAYER_CONFIG as C, SPELL_CONFIG as S } from '../config.js';
import { groundYOf } from './levelModel.js';

const overlap = (a, b, pad = 2) => a.x + a.w - pad > b.x && a.x + pad < b.x + b.w && a.y + a.h - pad > b.y && a.y + pad < b.y + b.h;
const box = o => ({ x: o.x, y: o.y, ...sizeOf(o) });

export function checkLevel(model) {
  const out = [], by = t => model.objects.filter(o => o.type === t), gy = groundYOf(model), m = model.mission, M = MISSIONS[m.type];
  const name = o => { const same = model.objects.filter(x => x.type === o.type), n = same.indexOf(o) + 1;
    return `${o.type === 'item' ? (o.itemType === m.item && m.itemLabel ? m.itemLabel : o.itemType) : T[o.type].label} ${same.length > 1 ? n : ''}`.trim(); };
  // 1) Pflichtobjekte
  const isBoss = o => enemyRegistry.defaults(o.enemyType).boss;
  [...new Set(['playerSpawn', ...(M ? M.requires(m) : [])])].forEach(t => { const has = t === 'boss' ? by('enemy').some(isBoss) : by(t).length; if (!has) out.push(`Warnung: ${t === 'boss' ? 'Bossgegner' : T[t].label} fehlt.`); });
  if (M) out.push(...M.editorCheck(model, m).map(t => `Warnung: ${t}`));
  // 2) Objekte in festen Objekten / im Boden / außerhalb
  const solids = model.objects.filter(o => T[o.type].solid);
  model.objects.filter(o => !T[o.type].solid).forEach(o => {
    const b = box(o);
    if (solids.some(s => overlap(b, box(s)))) out.push(`Warnung: ${name(o)} befindet sich innerhalb einer Plattform.`);
    else if (b.y + b.h > gy + 2) out.push(`Warnung: ${name(o)} befindet sich im Boden.`);
    if (b.x < 0 || b.y < 0 || b.x + b.w > model.width) out.push(`Warnung: ${name(o)} liegt außerhalb des Levels.`);
  });
  // 2b) Hindernisse/Plattformen, die vom Boden aus höher als jede Sprunghöhe sind, versperren den Weg
  const jhMax = C.jumpForce ** 2 / (2 * C.gravity) * 0.9;
  solids.filter(s => s.type === 'obstacle').forEach(s => { if (s.y + s.h >= gy - 2 && gy - s.y > jhMax) out.push(`Warnung: ${name(s)} ist höher als die Sprunghöhe (${Math.round(jhMax)} px) und blockiert den Weg.`); });
  // 2c) Zu wenig Platz über einem Hindernis (Plattform darüber): Heldi (40 px hoch) käme nicht hinüber
  const abil = abilitiesOf(SPELLS[model.spell]), ph = abil.includes('shrink') ? 20 : 40;      // Körperhöhe (Schrumpfen macht schmale Durchgänge passierbar)
  by('obstacle').forEach(o => solids.filter(p => p.type === 'platform' && p.platformType !== 'oneWay').forEach(p => {
    const gap = o.y - (p.y + p.h);
    if (p.x < o.x + o.w + 10 && p.x + p.w > o.x - 70 && gap >= -2 && gap < ph + 2) out.push(`Warnung: Über ${name(o)} ist zu wenig Platz (Plattform darüber) – Heldi kommt nicht hinüber.`);
  }));
  // 2d) Zu niedrige Durchgänge (zwischen Boden und Plattform/Fels): Heldi ist 40 px hoch, mit Schrumpf-Fähigkeit nur 20 px
  solids.filter(s => s.y + s.h < gy - 2).forEach(s => { const gap = gy - (s.y + s.h);
    if (gap > 0 && gap < ph + 2 && by('obstacle').every(o => !(o.x < s.x + s.w && o.x + o.w > s.x))) out.push(`Warnung: Der Durchgang unter ${name(s)} ist nur ${Math.round(gap)} px hoch – Heldi (${ph} px) passt nicht durch${abil.includes('shrink') ? '' : ' (nur mit der Fähigkeit "shrink")'}.`); });
  // 3) Zauber / Traumsand
  const sand = by('sand').length;
  if (!model.spell && sand) out.push('Hinweis: Traumsand ist gesetzt, aber kein Zauber gewählt – es wird nicht gespawnt.');
  if (model.spell && SPELLS[model.spell]) {
    if (!sand) out.push('Warnung: Zauber gewählt, aber kein Traumsand platziert.');
    else if (sand * S.sandValue < SPELLS[model.spell].cost) out.push(`Warnung: Nur ${sand * S.sandValue} Traumsand im Level, der Zauber kostet ${SPELLS[model.spell].cost}.`);
  }
  // 4) Erreichbarkeit (Schätzung): Oberflächen = Boden, Plattformen, Hindernisse; Sprunghöhe/-weite aus der aktuellen Physik
  const jm = (SPELLS[model.spell] ? SPELLS[model.spell].effects.filter(e => e.type === 'jumpBoost').reduce((a, e) => a * e.factor, 1) : 1), glide = abil.includes('glide');
  const jh = C.jumpForce ** 2 * jm * jm / (2 * C.gravity) * 0.9, jd = C.moveSpeed * (2 * C.jumpForce * jm / C.gravity) * 0.9 * (glide ? 3.2 : 1);   // Fähigkeiten verändern Sprunghöhe/-weite
  const pathSurf = s => s.platformType === 'moving' && s.path ? String(s.path).split(';').map(t => t.trim().split(',').map(Number)).filter(a => a.length === 2).map(([x, y]) => ({ x1: x, x2: x + s.w, y }))
    : s.platformType === 'auto' ? [{ x1: s.x, x2: s.x + s.w + (s.axis !== 'y' ? s.distance : 0), y: s.y }, { x1: s.x, x2: s.x + s.w, y: s.y + (s.axis === 'y' ? s.distance : 0) }] : [];
  const surf = [{ x1: 0, x2: model.width, y: gy }, ...solids.map(s => ({ x1: s.x, x2: s.x + s.w, y: s.y })), ...solids.flatMap(pathSurf)];
  const start = by('playerSpawn')[0];
  if (start) {
    const under = surf.filter(s => start.x + 24 > s.x1 && start.x < s.x2 && s.y >= start.y + 38).sort((a, b) => a.y - b.y)[0] || surf[0];
    const seen = new Set([under]), q = [under];
    while (q.length) { const a = q.pop();
      for (const b of surf) { if (seen.has(b)) continue;
        const dx = Math.max(0, b.x1 - a.x2, a.x1 - b.x2), rise = a.y - b.y;
        if (dx <= (rise <= 0 ? jd * 1.3 : jd) && rise <= jh) { seen.add(b); q.push(b); } } }
    const ok = o => { const b = box(o), cx = b.x + b.w / 2;
      return [...seen].some(s => cx >= s.x1 - 20 && cx <= s.x2 + 20 && b.y < s.y && s.y - (b.y + b.h) <= jh + 30); };
    // Wasser: Zonen sind nur mit der geforderten FÄHIGKEIT (z. B. underwater, geliefert vom gewählten Zauber) befahrbar
    const zones = by('water'), have = a => abilitiesOf(SPELLS[model.spell]).includes(a);
    const reached = new Set(zones.filter(z => [...seen].some(s => Math.abs(s.y - z.y) <= jh + 32 && Math.max(0, z.x - s.x2, s.x1 - (z.x + z.w)) <= 40)));
    for (let more = true; more;) { more = false; zones.forEach(a => { if (!reached.has(a) && [...reached].some(b => a.x <= b.x + b.w + 2 && a.x + a.w >= b.x - 2 && a.y <= b.y + b.h + 2 && a.y + a.h >= b.y - 2)) { reached.add(a); more = true; } }); }
    const zoneOf = o => { const b = box(o), cx = b.x + b.w / 2, cy = b.y + b.h / 2; return zones.find(z => cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h); };
    const okAny = o => { const z = zoneOf(o); return z ? have(z.requires || 'underwater') && reached.has(z) : ok(o); };
    ['item', 'goal', 'npc', 'checkpoint'].forEach(t => by(t).forEach(o => { if (!okAny(o)) { const z = zoneOf(o);
      out.push(z ? `Warnung: ${name(o)} liegt unter Wasser und ist ohne Fähigkeit "${z.requires || 'underwater'}" nicht erreichbar${have(z.requires || 'underwater') ? ' (Wasserzone nicht von der Oberfläche aus erreichbar)' : ' – der gewählte Zauber liefert sie nicht'}.`
              : `Warnung: ${name(o)} ist vermutlich nicht erreichbar (Sprunghöhe ${Math.round(jh)} px).`); } }));
    const lost = by('sand').filter(o => !okAny(o)).length; if (lost) out.push(`Warnung: ${lost} Traumsand-Objekt(e) sind vermutlich nicht erreichbar.`);
  }
  return out;
}
