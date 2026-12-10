/**
 * registry.js – Zweck: GEGNER-REGISTER. Level referenzieren Gegner nur per Typname ({ type:'bearwolf', x, y }).
 * Neuer Gegner: Klasse von Enemy ableiten, in enemies/index.js EINE Zeile `enemyRegistry.register('name', Klasse)` – fertig
 * (Engine, Level-Loader und Editor-Auswahl lesen dieses Register).
 */
export class EnemyRegistry {
  constructor() { this.types = new Map(); }
  register(type, cls) { if (this.types.has(type)) console.warn(`[Gegner] "${type}" wird überschrieben`); this.types.set(type, cls); return this; }
  has(type) { return this.types.has(type); }
  list() { return [...this.types.keys()]; }
  /** Standardwerte (Größe, Farbe, Leben …) eines Typs – für Editor und Asset-Registrierung. */
  defaults(type) { return (this.types.get(type) || this.types.get('boggart')).defaults; }
  /** @param {{type?:string,x:number,y:number}} def @returns {Enemy} */
  create(def) {
    let Cls = this.types.get(def.type || 'boggart');
    if (!Cls) { console.error(`[Gegner] unbekannter Typ "${def.type}" – nutze Boggart (vorhanden: ${this.list().join(', ')})`); Cls = this.types.get('boggart'); }
    return new Cls(def);
  }
}
export const enemyRegistry = new EnemyRegistry();
