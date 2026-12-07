/**
 * sceneManager.js – Zweck: Zentrale Szenensteuerung. Garantiert: immer genau EINE Szene aktiv.
 * show(): alte Szene vollständig beenden (exit) + DOM leeren, erst dann neue Szene aufbauen und starten.
 * Es gibt keine Überblendung/Vorladung: die nächste Szene existiert erst, wenn sie dran ist.
 */
export class SceneManager {
  /** @param {HTMLElement} root Container, der immer nur die aktive Szene enthält */
  constructor(root) { this.root = root; this.current = null; }
  /** @param {Scene} scene @returns {Promise<any>} Ergebnis der Szene, sobald sie abgeschlossen ist */
  async show(scene) {
    if (this.current) { await this.current.exit(); this.current = null; }
    this.root.replaceChildren();
    await scene.enter(this.root);
    this.current = scene;
    return scene.run();
  }
}
