/**
 * registry.js – Zweck: PLATTFORMTYP-REGISTER. Ein Level beschreibt Plattformen nur als Daten: { type: 'breakable', x, y, w, h, breakDelay: 1 }.
 * Neuer Plattformtyp: Klasse von Platform ableiten (platforms/Platform.js), in platforms/index.js mit register('name', Klasse) anmelden –
 * Engine und Editor (Typauswahl + Eigenschaftsfelder) übernehmen ihn automatisch.
 */
export class PlatformRegistry {
  constructor() { this.types = new Map(); }
  register(type, cls) { this.types.set(type, cls); return this; }
  has(type) { return this.types.has(type); }
  list() { return [...this.types.keys()]; }
  color(type) { return (this.types.get(type) || this.types.get('solid')).color; }
  /** @returns {Platform} (unbekannter Typ -> Meldung + Standardplattform) */
  create(def) {
    let Cls = this.types.get(def.type || 'solid');
    if (!Cls) { console.error(`[Plattform] unbekannter Typ "${def.type}" (vorhanden: ${this.list().join(', ')}) – nutze solid`); Cls = this.types.get('solid'); }
    return new Cls(def);
  }
  /** Eigenschaftsfelder aller Typen für den Editor (jedes Feld erscheint nur bei den Typen, die es deklarieren). */
  editorProps() {
    const out = new Map();
    this.types.forEach((cls, type) => (cls.props || []).forEach(f => { const e = out.get(f.key) || { ...f, forTypes: [] }; e.forTypes.push(type); out.set(f.key, e); }));
    return [...out.values()].map(f => ({ ...f, showIf: o => f.forTypes.includes(o.platformType || 'solid') }));
  }
}
export const platformRegistry = new PlatformRegistry();
