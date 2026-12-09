/**
 * sensors.js – Zweck: Gyroskop (Device Orientation) für Neigung UND Bewegungssensor (Device Motion) für Schütteln.
 * `tilt` in [-1..1]; `active` erst bei echten Messwerten; `shakeQueued` wird bei kräftigem Schütteln gesetzt.
 */
import { PLAYER_CONFIG as C, SPELL_CONFIG as S } from './config.js';
export class Sensors {
  constructor() {
    this.tilt = 0; this.active = false; this.supported = 'DeviceOrientationEvent' in window;
    this.motionOk = false; this.shakeQueued = false; this.lastM = null; this.lastShake = 0; this.listening = false;
  }
  /**
   * Fragt (iOS) beide Erlaubnisse GLEICHZEITIG an – beide Aufrufe müssen direkt in der Nutzergeste starten.
   * @returns {Promise<boolean>} true, wenn die Orientierung (Neigung) erlaubt ist; `motionOk` zeigt Schütteln an
   */
  async enable() {
    const perm = async K => {
      if (!K) return false;
      if (typeof K.requestPermission !== 'function') return true;
      try { return (await K.requestPermission()) === 'granted'; } catch { return false; }
    };
    const [o, m] = await Promise.all([perm(window.DeviceOrientationEvent), perm(window.DeviceMotionEvent)]);
    this.motionOk = m;
    if (!this.listening) {
      this.listening = true;
      if (o) window.addEventListener('deviceorientation', e => this.onData(e));
      if (m) window.addEventListener('devicemotion', e => this.onMotion(e));
    }
    return o;
  }
  /** Querformat: Achse wechselt (gamma -> beta). Totzone/Vollausschlag aus PLAYER_CONFIG. */
  onData(e) {
    const angle = (screen.orientation && screen.orientation.angle) || 0;
    const v = angle === 90 ? e.beta : angle === 270 ? -e.beta : e.gamma;
    if (v == null) return;
    this.active = true;
    const a = Math.abs(v);
    this.tilt = a < C.tiltDeadzoneDeg ? 0 : Math.sign(v) * Math.min(1, a / C.tiltFullDeg);
  }
  /** Schütteln = großer Sprung des Beschleunigungsbetrags zwischen zwei Events (mit Cooldown). */
  onMotion(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
    const mag = Math.hypot(a.x, a.y, a.z), d = this.lastM == null ? 0 : Math.abs(mag - this.lastM), now = performance.now();
    this.lastM = mag;
    if (d > S.shakeThreshold && now - this.lastShake > S.shakeCooldown * 1000) { this.lastShake = now; this.shakeQueued = true; }
  }
  consumeShake() { const s = this.shakeQueued; this.shakeQueued = false; return s; }
  waitForData(ms) {
    return new Promise(res => { const t = Date.now(); const i = setInterval(() => {
      if (this.active || Date.now() - t > ms) { clearInterval(i); res(this.active); } }, 50); });
  }
}
