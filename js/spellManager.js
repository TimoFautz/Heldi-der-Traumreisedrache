/**
 * spellManager.js – Zweck: ZENTRALE ZAUBER-ZUSTANDSMASCHINE (unabhängig von konkreten Zaubertypen, kennt keine Zaubernamen).
 *
 *   CHARGING ──(Traumsand ≥ cost)──▶ READY ──(activateSpell: R / Schütteln)──▶ ACTIVE ──(Dauer abgelaufen)──▶ EXPIRED ──▶ CHARGING / READY
 *
 *   CHARGING  Traumsand wird gesammelt, Zauber noch nicht bereit.
 *   READY     genug Traumsand; Zauber bereit, aber NOCH NICHT aktiv: passive Fähigkeiten und aktive Fähigkeit sind aus.
 *   ACTIVE    Verwandlung läuft (Countdown aus `spell.duration` in ms): passive Fähigkeiten wirken (Game.applyEffects), die aktive Fähigkeit
 *             steht über die Slingshot-Eingabe bereit.
 *   EXPIRED   Dauer vorbei: alle Effekte zurückgesetzt (Größe, Fähigkeiten, laufende Eingabe, Dash …), kurz sichtbar, dann zurück zu
 *             CHARGING – oder direkt READY, wenn das Traumsand (Aufladelogik, z. B. enemySand) schon wieder reicht.
 *
 * Aktivierung und Anwendung sind GETRENNT:
 *   activateSpell()                      – Verwandlung starten (kostet `cost` Traumsand) – ausgelöst durch R bzw. Schütteln
 *   useActiveAbility(direction, strength) – aktive Fähigkeit ausführen – ausgelöst durch die Slingshot-Geste (Ziehen + Loslassen)
 * Der Countdown läuft nur in Game.update – bei Pause steht er still.
 */
import { abilityRegistry } from './abilities/index.js';
import { MAGIC_CONFIG as MG, SPELL_CONFIG as SC } from './config.js';

export const SPELL_STATE = { CHARGING: 'charging', READY: 'ready', ACTIVE: 'active', EXPIRED: 'expired' };

export class SpellManager {
  /** @param {Game} g @param {object} spell Zauberdefinition (spells.js) */
  constructor(g, spell) { this.g = g; this.spell = spell; this.state = SPELL_STATE.CHARGING; this.remaining = 0; this.ability = null; this.expiredT = 0; }
  get isActive() { return this.state === SPELL_STATE.ACTIVE; }
  get isReady() { return this.state === SPELL_STATE.READY; }
  get cost() { return this.spell.cost; }

  /** Pro Physikschritt: Countdown, Übergänge CHARGING ⇄ READY, EXPIRED nach kurzer Anzeige. */
  update(dt) {
    if (this.isActive) {
      this.remaining -= dt; if (this.ability) this.ability.update(dt);
      if (this.remaining <= 0) this.expire();
      return;
    }
    if (this.state === SPELL_STATE.EXPIRED && (this.expiredT -= dt) > 0) return;       // "Zauber beendet" bleibt kurz sichtbar
    this.state = this.g.sand >= this.cost ? SPELL_STATE.READY : SPELL_STATE.CHARGING;   // EXPIRED darf direkt zu READY, wenn genug Traumsand da ist
  }
  /** Verwandlung aktivieren (nur aus READY). @returns {boolean} true, wenn aktiviert */
  activateSpell() {
    if (this.isActive) return false;
    if (!this.isReady) { this.g.cb.onHint('✨ Noch zu wenig Traumsand – sammle mehr!'); return false; }
    this.g.sand -= this.cost; this.begin(this.spell.duration / 1000);
    this.g.cb.onHint(`✨ ${this.spell.name} aktiviert!`); return true;
  }
  /** ACTIVE starten (auch beim Laden eines Checkpoints, dann mit Restzeit und ohne Kosten). */
  begin(seconds) {
    this.state = SPELL_STATE.ACTIVE; this.remaining = seconds;
    this.ability = this.spell.active ? abilityRegistry.create(this.spell.active, this.g, this.spell) : null;
    this.g.input.magicEnabled = !!this.ability;                                          // Slingshot nur mit aktiver Fähigkeit
  }
  /** Aktive Fähigkeit ausführen: direction = Einheitsvektor der WIRKUNG, strength 0..1. */
  useActiveAbility(direction, strength) {
    if (!this.isActive || !this.ability) return false;
    const ok = this.ability.canUse(); if (ok !== true) { if (typeof ok === 'string') this.g.cb.onHint('✨ ' + ok); return false; }
    this.ability.activate(direction, strength); return true;
  }
  /** Slingshot-Freigabe (Anker − Endpunkt in px) in Richtung/Stärke umrechnen und ausführen. */
  handleRelease(rel) {
    if (!rel || !rel.aimed || !this.isActive || !this.ability) return false;
    const len = Math.hypot(rel.dx, rel.dy);
    if (len < MG.minPull) { this.g.cb.onHint('✨ Weiter ziehen, dann loslassen'); return false; }
    return this.useActiveAbility({ x: rel.dx / len, y: rel.dy / len }, Math.min(1, len / MG.maxPull));
  }
  /** Zauber endet: ALLE Effekte sauber zurücksetzen (passiv: Game.applyEffects gibt keine Fähigkeiten mehr, Größe passt sich an). */
  expire() {
    const g = this.g; this.state = SPELL_STATE.EXPIRED; this.remaining = 0; this.expiredT = SC.expiredHold; this.ability = null;
    g.input.magicEnabled = false; if (g.input.cancelMagic) g.input.cancelMagic();         // laufende Slingshot-Eingabe sauber abbrechen
    g.player.dash = null; g.player.boostX = 0;                                             // Dash/Luftsprung-Schub beenden (Projektile fliegen weiter)
    g.cb.onHint('✨ Zauber beendet – sammle neues Traumsand');
  }
  /** Checkpoint-Speicher */
  snapshot() { return { active: this.isActive, remaining: this.remaining }; }
  restore(s) {
    if (s && s.active) this.begin(s.remaining);
    else { this.state = SPELL_STATE.CHARGING; this.ability = null; this.remaining = 0; this.g.input.magicEnabled = false; if (this.g.input.cancelMagic) this.g.input.cancelMagic(); }
  }
}
