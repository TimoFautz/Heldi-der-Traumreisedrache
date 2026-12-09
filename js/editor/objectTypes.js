/**
 * objectTypes.js – Zweck: REGISTER der Editor-Werkzeuge (rein Daten). Neues Objekt = neuer Eintrag hier
 * (+ Engine-Unterstützung für die Exportsammlung `collection`).
 *  label/icon/color  Darstellung in Werkzeugleiste und Karte
 *  collection        Name im exportierten Level (z. B. 'platforms')   single: genau ein Objekt (exportiert als {x,y})
 *  w,h               Standardgröße (px); resizable: Größe im Eigenschaftenfenster änderbar (wird exportiert)
 *  anchor            'tl' = Rasterzelle links oben, 'bl' = unten links in der Zelle (Objekte stehen auf der Zelle)
 *  extra             weitere Eigenschaften { key, label, type, def }; key 'type' bei Items wird als Exportfeld `type` geschrieben
 *  solid             true = andere Objekte dürfen nicht darin liegen (Warnung)
 */
export const OBJECT_TYPES = {
  platform:    { label: 'Plattform', icon: '▬', color: '#8a5a2b', collection: 'platforms', w: 128, h: 32, anchor: 'tl', resizable: true, solid: true },
  obstacle:    { label: 'Hindernis', icon: '📦', color: '#8d6e63', collection: 'obstacles', w: 50, h: 40, anchor: 'bl', resizable: true, solid: true },
  playerStart: { label: 'Spielerstart', icon: '🐉', color: '#4cd964', collection: 'playerStart', single: true, w: 48, h: 40, anchor: 'bl' },
  npc:         { label: 'Händler', icon: '🧑', color: '#c78a4b', collection: 'npcs', w: 50, h: 64, anchor: 'bl',
                 extra: [{ key: 'key', label: 'Asset-Key', type: 'text', def: 'merchant' }, { key: 'label', label: 'Name', type: 'text', def: 'Händler' }] },
  enemy:       { label: 'Boggart', icon: '👺', color: '#c0392b', collection: 'enemies', w: 40, h: 40, anchor: 'bl',
                 extra: [{ key: 'range', label: 'Patrouille (px)', type: 'number', def: 192 }] },
  item:        { label: 'Sammelobjekt', icon: '🧀', color: '#ffd93b', collection: 'items', w: 34, h: 34, anchor: 'bl',
                 extra: [{ key: 'itemType', exportAs: 'type', label: 'Typ', type: 'text', def: null }] },   // def null = Objekttyp der Mission
  sand:        { label: 'Traumsand', icon: '✨', color: '#b388ff', collection: 'sand', w: 24, h: 24, anchor: 'bl' },
  goal:        { label: 'Endziel', icon: '🏁', color: '#fdd835', collection: 'goal', single: true, w: 50, h: 90, anchor: 'bl' },
  chaser:      { label: 'Fliehender Boggart (Start)', icon: '🏃', color: '#e57373', collection: 'chaser', single: true, w: 40, h: 40, anchor: 'bl' },
  checkpoint:  { label: 'Kontrollpunkt', icon: '🚩', color: '#26a69a', collection: 'checkpoints', w: 32, h: 64, anchor: 'bl' },
  decoration:  { label: 'Dekoration', icon: '🌳', color: '#81c784', collection: 'decorations', w: 64, h: 64, anchor: 'bl', resizable: true,
                 extra: [{ key: 'key', label: 'Asset-Key', type: 'text', def: 'deco' }] }
};
