import { PLAYER_CONFIG as C } from './config.js';
/**
 * input.js – Zweck: Vereinheitlicht Eingaben.
 * Bewegung: Gyroskop (mobil, einzige Hauptsteuerung) > virtuelle Buttons (nur Fallback) > A/D.
 * Springen: Leertaste (Desktop) oder JEDE Berührung des Bildschirms (mobil).
 */
export class Input {
  static isTouch = navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  constructor(sensors) {
    this.sensors = sensors; this.keys = new Set(); this.virt = 0; this.jumpQueued = false;
    // Nie scrollen/zoomen/Kontextmenü: Standard-Gesten blockieren
    ['touchmove', 'gesturestart', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
    window.addEventListener('keydown', e => { this.keys.add(e.code); if (e.code === 'Space') { this.jumpQueued = true; e.preventDefault(); } });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    // Jeder Touch springt – außer auf Richtungsbuttons, Menüs und Dialog
    document.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !e.target.closest('#pad button, .screen, #dialog, #hud button')) this.jumpQueued = true;
    });
    document.querySelectorAll('#pad button').forEach(b => {
      const dir = Number(b.dataset.dir);
      b.addEventListener('pointerdown', () => { this.virt = dir; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { if (this.virt === dir) this.virt = 0; }));
    });
  }
  /** @returns {number} -1 links, 0 stehen, 1 rechts (analog beim Neigen) */
  get direction() {
    if (this.sensors.active) return C.analogTilt ? this.sensors.tilt : Math.sign(this.sensors.tilt);   // digital = gleiche Sprungweite
    if (this.virt) return this.virt;
    return (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
  }
  consumeJump() { const j = this.jumpQueued; this.jumpQueued = false; return j; }
}
