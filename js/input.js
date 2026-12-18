/**
 * input.js – Zweck: Vereinheitlicht ALLE Eingaben. Kennt keine konkreten Zauber.
 * Bewegung: Gyroskop (useTilt+aktiv) > virtuelle Buttons (Fallback) > A/D.   Springen: Leertaste oder Tippen.
 * MAGIE (einheitlich für alle Drachenformen, wie bei Angry Birds – Wirkung zeigt ENTGEGEN der Zugrichtung):
 *   Handy:   Finger halten → vom Spieler weg ziehen (Zielmodus, Magielinie) → loslassen löst aus
 *   Desktop: R halten → Maus ziehen (Vorschau) → R loslassen
 * Kurzes Tippen (< tapMs, ohne Ziehen) bleibt ein Sprung; Halten ohne Ziehen schwimmt aufwärts (Wasser) bzw. löst "Richtung-egal"-Magie aus.
 * Die Eingabe wird nur HIER verarbeitet; das Ergebnis liefert consumeMagic() einmal pro Loslassen, magicAim beschreibt das laufende Zielen.
 */
import { PLAYER_CONFIG as C, MAGIC_CONFIG as MG } from './config.js';
const UI = '.pad button, .hud button, .spellhud, .screen';
export class Input {
  static isTouch = navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  constructor(sensors) {
    this.sensors = sensors; this.keys = new Set(); this.virt = 0; this.jumpQueued = false; this.useTilt = true; this.touches = new Set();
    this.magicEnabled = false; this.magic = { state: 'idle' }; this.release = null; this.mouse = { x: 0, y: 0 };
    ['touchmove', 'gesturestart', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
    window.addEventListener('keydown', e => {
      if (e.target.matches && e.target.matches('input, textarea, select')) return;   // Tippen in Formularfeldern (Editor) nicht abfangen
      this.keys.add(e.code);
      if (e.code === 'Space') { this.jumpQueued = true; e.preventDefault(); }
      if (e.code === 'KeyR' && !e.repeat && this.magicEnabled && this.magic.state === 'idle') this.startMagic('key', this.mouse.x, this.mouse.y);   // R halten: Zielmodus
    });
    window.addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'KeyR' && this.magic.source === 'key') this.endMagic(); });   // R loslassen: auslösen
    document.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || e.target.closest(UI)) return;
      if (!this.magicEnabled) { this.jumpQueued = true; this.touches.add(e.pointerId); return; }                 // ohne Magie: Tippen = sofort springen
      if (this.magic.state === 'idle') this.startMagic('touch', e.clientX, e.clientY, e.pointerId);               // mit Magie: erst entscheiden (Tippen / Halten / Ziehen)
    });
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'touch') { this.mouse.x = e.clientX; this.mouse.y = e.clientY; }
      const m = this.magic; if (m.state === 'idle') return;
      if (m.source === 'touch' && e.pointerId === m.id) { m.x = e.clientX; m.y = e.clientY; } else if (m.source === 'key' && e.pointerType !== 'touch') { m.x = e.clientX; m.y = e.clientY; } else return;
      if (m.state === 'pending' && Math.hypot(m.ax - m.x, m.ay - m.y) > MG.dragStart) m.state = 'aiming';
    });
    ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, e => {
      this.touches.delete(e.pointerId);
      if (this.magic.source === 'touch' && e.pointerId === this.magic.id) this.endMagic();
    }));
  }
  startMagic(source, x, y, id = null) { this.magic = { state: 'pending', source, ax: x, ay: y, x, y, t0: performance.now(), id }; }
  /** Loslassen: Zug auswerten → Magie-Freigabe, kurzes Tippen → Sprung, Halten ohne Ziehen → "Richtung egal"-Freigabe. */
  endMagic() {
    const m = this.magic; this.magic = { state: 'idle' };
    if (m.state === 'aiming') this.release = { dx: m.ax - m.x, dy: m.ay - m.y, aimed: true };                      // Wirkung ENTGEGEN der Zugrichtung
    else if (m.source === 'touch' && performance.now() - m.t0 < MG.tapMs) this.jumpQueued = true;
    else this.release = { dx: 0, dy: 0, aimed: false };
  }
  /** @returns {{dx,dy,aimed}|null} Magie-Freigabe seit dem letzten Aufruf (dx,dy = Anker − Endpunkt in Bildschirm-px) */
  consumeMagic() { const r = this.release; this.release = null; return r; }
  /** @returns {{state,ax,ay,x,y,dx,dy}|null} laufendes Zielen/Halten (für Vorschau, Zugband, Zeitlupe) */
  get magicAim() { const m = this.magic; return m.state === 'idle' ? null : { state: m.state, ax: m.ax, ay: m.ay, x: m.x, y: m.y, dx: m.ax - m.x, dy: m.ay - m.y }; }
  /** Bindet die Fallback-Buttons der aktuellen PlatformerScene (Elemente verschwinden mit der Szene). */
  attachPad(pad) {
    pad.querySelectorAll('button').forEach(b => {
      const dir = Number(b.dataset.dir);
      b.addEventListener('pointerdown', () => { this.virt = dir; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { if (this.virt === dir) this.virt = 0; }));
    });
  }
  detachPad() { this.virt = 0; this.magic = { state: 'idle' }; this.magicEnabled = false; }
  get direction() {
    if (this.useTilt && this.sensors.active) return C.analogTilt ? this.sensors.tilt : Math.sign(this.sensors.tilt);
    if (this.virt) return this.virt;
    return (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
  }
  /** Sprungtaste/Berührung wird gehalten (unter Wasser: aufwärts schwimmen). Mit Magie: Finger >150 ms gehalten, solange NICHT gezogen wird. */
  get jumpHeld() {
    if (this.keys.has('Space')) return true;
    if (!this.magicEnabled) return this.touches.size > 0;
    const m = this.magic; return m.state === 'pending' && m.source === 'touch' && performance.now() - m.t0 > 150;
  }
  consumeJump() { const j = this.jumpQueued; this.jumpQueued = false; return j; }
}
