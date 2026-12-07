/**
 * input.js – Zweck: Vereinheitlicht Tastatur, Touch und Gyroskop.
 * Das Spiel fragt nur `direction` (-1/0/1) und `consumeJump()` ab.
 */
export class Input {
  /** @param {import('./sensors.js').Sensors} sensors */
  constructor(sensors) {
    this.sensors = sensors; this.keys = new Set(); this.jumpQueued = false;
    window.addEventListener('keydown', e => {
      this.keys.add(e.code);
      if (e.code === 'Space') { this.jumpQueued = true; e.preventDefault(); }
    });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    // Tippen auf das Canvas = springen
    document.getElementById('canvas').addEventListener('pointerdown', () => { this.jumpQueued = true; });
  }
  /** @returns {number} Bewegungsrichtung; Gyroskop hat Vorrang, sonst Tastatur */
  get direction() {
    if (this.sensors.active) return this.sensors.tilt;
    return (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
           (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
  }
  /** @returns {boolean} true, wenn seit dem letzten Aufruf Sprung angefordert wurde */
  consumeJump() { const j = this.jumpQueued; this.jumpQueued = false; return j; }
}
