/**
 * objectTypes.js – Zweck: REGISTER der Editor-Werkzeuge (rein Daten). Neues Objekt = neuer Eintrag hier
 * (+ Engine-Unterstützung für die Exportsammlung `collection`).
 *  label/icon/color  Darstellung in Werkzeugleiste und Karte
 *  collection        Name im exportierten Level (z. B. 'platforms')   single: genau ein Objekt (exportiert als {x,y})
 *  w,h               Standardgröße (px); resizable: Größe im Eigenschaftenfenster änderbar (wird exportiert)
 *  anchor            'tl' = Rasterzelle links oben, 'bl' = unten links in der Zelle (Objekte stehen auf der Zelle)
 *  extra             weitere Eigenschaften { key, label, type, def }; key 'type' bei Items wird als Exportfeld `type` geschrieben
 *  size              optional Funktion o => {w,h} (Größe hängt von Eigenschaften ab, z. B. Gegnertyp)
 *  solid             true = andere Objekte dürfen nicht darin liegen (Warnung)
 */
import { enemyRegistry } from '../enemies/index.js';
import { projectileRegistry } from '../projectiles/index.js';
import { platformRegistry } from '../platforms/index.js';

/** "x,y; x,y" -> [{x,y}] (leer/ungültig -> undefined, dann gilt der Standardpfad der Engine) */
const parsePath = t => { const pts = String(t || '').split(';').map(s => s.trim().split(',').map(Number)).filter(a => a.length === 2 && a.every(Number.isFinite)).map(([x, y]) => ({ x, y })); return pts.length >= 2 ? pts : undefined; };
const formatPath = pts => (pts || []).map(p => `${p.x},${p.y}`).join('; ');

export const OBJECT_TYPES = {
  platform:    { label: 'Plattform', icon: '▬', color: '#8a5a2b', collection: 'platforms', w: 128, h: 32, anchor: 'tl', resizable: true, solid: true,
                 colorOf: o => platformRegistry.color(o.platformType),            // Farbe je Plattformtyp (aus dem Register)
                 // Typ + typabhängige Felder kommen aus dem Plattform-Register (Typ-Klassen deklarieren ihre `props`) – neue Typen erscheinen automatisch
                 extra: [{ key: 'platformType', exportAs: 'type', label: 'Typ', type: 'select', options: () => platformRegistry.list(), def: 'solid', omitDefault: true },
                         ...platformRegistry.editorProps().map(f => ({ ...f, toExport: f.type === 'path' ? parsePath : undefined, fromLevel: f.type === 'path' ? formatPath : undefined }))] },
  obstacle:    { label: 'Hindernis', icon: '📦', color: '#8d6e63', collection: 'obstacles', w: 50, h: 40, anchor: 'bl', resizable: true, solid: true },
  water:       { label: 'Wasser (WaterZone)', icon: '🌊', color: '#4fc3f7', alpha: 0.45, collection: 'water', w: 160, h: 96, anchor: 'tl', resizable: true,
                 extra: [{ key: 'requires', label: 'Benötigte Fähigkeit', type: 'text', def: 'underwater', omitDefault: true }] },   // ohne Fähigkeit: an der Oberfläche; mit: tauchen
  playerSpawn: { label: 'PlayerSpawner', icon: '🐉', color: '#4cd964', collection: 'playerSpawn', single: true, w: 48, h: 40, anchor: 'bl' },
  npc:         { label: 'Händler', icon: '🧑', color: '#c78a4b', collection: 'npcs', w: 50, h: 64, anchor: 'bl',
                 extra: [{ key: 'key', label: 'Asset-Key', type: 'text', def: 'merchant' }, { key: 'label', label: 'Name', type: 'text', def: 'Händler' }] },
  enemy:       { label: 'Gegner', icon: '👺', color: '#c0392b', collection: 'enemies', w: 40, h: 40, anchor: 'bl',
                 size: o => { const d = enemyRegistry.defaults(o.enemyType); return { w: d.w, h: d.h }; },   // Größe je Gegnertyp (Register)
                 extra: [{ key: 'enemyType', exportAs: 'type', label: 'Gegnertyp', type: 'select', options: () => enemyRegistry.list(), def: 'boggart' },
                         { key: 'range', label: 'Patrouille (px)', type: 'number', def: 192 },
                         { key: 'arenaMin', label: 'Boss-Arena von x', type: 'number', def: 0, omitDefault: true, showIf: o => enemyRegistry.defaults(o.enemyType).boss },
                         { key: 'arenaMax', label: 'Boss-Arena bis x', type: 'number', def: 0, omitDefault: true, showIf: o => enemyRegistry.defaults(o.enemyType).boss },
                         { key: 'canShoot', label: 'Kann schießen', type: 'checkbox', def: false, omitDefault: true },
                         { key: 'shootCooldown', label: 'Schuss-Abklingzeit (ms)', type: 'number', def: 3000, omitDefault: true },
                         { key: 'projectile', label: 'Projektil (leer = Standard)', type: 'select', options: () => ['', ...projectileRegistry.list().filter(t => projectileRegistry.get(t).team === 'enemy')], def: '', omitDefault: true }] },
  hazard:      { label: 'Falle (Schaden)', icon: '⚠️', color: '#ff7043', collection: 'hazards', w: 48, h: 24, anchor: 'bl', resizable: true,
                 extra: [{ key: 'damage', label: 'Schaden', type: 'number', def: 1 }] },
  item:        { label: 'Sammelobjekt', icon: '🧀', color: '#ffd93b', collection: 'items', w: 34, h: 34, anchor: 'bl',
                 extra: [{ key: 'itemType', exportAs: 'type', label: 'Typ', type: 'text', def: null }] },   // def null = Objekttyp der Mission
  sand:        { label: 'Traumsand', icon: '✨', color: '#b388ff', collection: 'sand', w: 24, h: 24, anchor: 'bl' },
  goal:        { label: 'Endziel', icon: '🏁', color: '#fdd835', collection: 'goal', single: true, w: 50, h: 90, anchor: 'bl' },
  chaser:      { label: 'Fliehender Boggart (Start)', icon: '🏃', color: '#e57373', collection: 'chaser', single: true, w: 40, h: 40, anchor: 'bl' },
  checkpoint:  { label: 'Checkpoint', icon: '🚩', color: '#26a69a', collection: 'checkpoints', w: 32, h: 64, anchor: 'bl' },
  decoration:  { label: 'Dekoration', icon: '🌳', color: '#81c784', collection: 'decorations', w: 64, h: 64, anchor: 'bl', resizable: true,
                 extra: [{ key: 'key', label: 'Asset-Key', type: 'text', def: 'deco' }] }
};

/** Größe eines platzierten Objekts (px): Typ-Funktion, eigene w/h bei resizable, sonst Typ-Standard. */
export const sizeOf = o => { const T = OBJECT_TYPES[o.type]; return T.size ? T.size(o) : T.resizable ? { w: o.w, h: o.h } : { w: T.w, h: T.h }; };
