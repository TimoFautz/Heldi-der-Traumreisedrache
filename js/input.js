/**
 * input.js – Zweck: Vereinheitlicht Eingaben.
 * Bewegung: Gyroskop (nur wenn useTilt+aktiv) > virtuelle Buttons (nur Fallback) > A/D.
 * Springen: Leertaste ODER jede Berührung (ruft in game.js dieselbe jump()-Funktion auf).
 */
import { PLAYER_CONFIG as C } from './config.js';
export class Input {
  static isTouch = navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  constructor(sensors) {
    this.sensors = sensors; this.keys = new Set(); this.virt = 0; this.jumpQueued = false; this.useTilt = true; this.padEl = null;
    ['touchmove', 'gesturestart', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
    window.addEventListener('keydown', e => { this.keys.add(e.code); if (e.code === 'Space') { this.jumpQueued = true; e.preventDefault(); } });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    document.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !e.target.closest('.pad button, .hud button, .screen')) this.jumpQueued = true;
    });
  }
  /** Bindet die Fallback-Buttons der aktuellen PlatformerScene (Elemente verschwinden mit der Szene). */
  attachPad(pad) {
    this.padEl = pad;
    pad.querySelectorAll('button').forEach(b => {
      const dir = Number(b.dataset.dir);
      b.addEventListener('pointerdown', () => { this.virt = dir; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { if (this.virt === dir) this.virt = 0; }));
    });
  }
  detachPad() { this.padEl = null; this.virt = 0; }
  get direction() {
    if (this.useTilt && this.sensors.active) return C.analogTilt ? this.sensors.tilt : Math.sign(this.sensors.tilt);
    if (this.virt) return this.virt;
    return (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
  }
  consumeJump() { const j = this.jumpQueued; this.jumpQueued = false; return j; }
}
