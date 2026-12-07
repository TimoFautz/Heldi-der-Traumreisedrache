/**
 * debug.js – Zweck: Live-Debugpanel (nur mit ?debug in der URL).
 * Ändert direkt PLAYER_CONFIG und zeigt abgeleitete Werte (Sprunghöhe, Flugzeit, Sprungweite, FPS).
 */
import { PLAYER_CONFIG as C } from './config.js';
export function initDebug() {
  if (!/[?&]debug/.test(location.search)) return;
  const p = document.createElement('div'); p.id = 'debug';
  p.innerHTML = ['moveSpeed', 'jumpForce', 'gravity'].map(k => `<label>${k} <input type="number" step="50" data-k="${k}" value="${C[k]}"></label>`).join('') + '<small></small>';
  document.getElementById('app').appendChild(p);
  p.addEventListener('input', e => { if (e.target.dataset.k) C[e.target.dataset.k] = Number(e.target.value) || 0; });
  setInterval(() => {
    const h = C.jumpForce ** 2 / (2 * C.gravity), t = 2 * C.jumpForce / C.gravity;
    p.querySelector('small').textContent = `Höhe ${h.toFixed(0)}px · Weite ${(C.moveSpeed * t).toFixed(0)}px · ${Math.round(window.heldiFps || 0)} FPS`;
  }, 400);
}
