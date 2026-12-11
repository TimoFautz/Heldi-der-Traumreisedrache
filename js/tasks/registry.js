/**
 * registry.js – Zweck: AUFGABENTYP-REGISTER. Eine Lernaufgabe in der Story ist reine Daten:
 *   learningEvents: [{ phase: 'afterGameplay', type: 'numberInput', … }]
 * Die Engine (QuestionScene) kennt nur dieses Register, keine konkrete Aufgabe und keinen Ort.
 * Neuer Aufgabentyp: Klasse von Task ableiten (tasks/Task.js), in tasks/index.js mit register('name', Klasse) anmelden – fertig.
 */
export class TaskRegistry {
  constructor() { this.types = new Map(); }
  register(type, cls) { if (this.types.has(type)) console.warn(`[Aufgabe] "${type}" wird überschrieben`); this.types.set(type, cls); return this; }
  has(type) { return this.types.has(type); }
  get(type) { return this.types.get(type); }
  list() { return [...this.types.keys()]; }
}
export const taskRegistry = new TaskRegistry();
