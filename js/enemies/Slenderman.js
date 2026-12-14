/**
 * Slenderman.js – Zweck: der Boss "Slenderman" (nur Daten: Größe, Leben, Phasen). Verhalten kommt aus Boss.js / bossBehaviors.js.
 *   Phase 1  langsam verfolgen · Phase 2  teleportieren · Phase 3  zusätzliche Gegner freisetzen (mehr Druck)
 * Weitere Phasen oder Angriffe: einfach in `phases` ergänzen.
 */
import { Boss } from './Boss.js';
export class Slenderman extends Boss {
  static defaults = { ...Boss.defaults, key: 'slenderman', label: 'Slenderman', name: 'SLENDERMAN', color: '#263238', w: 44, h: 120, hp: 14, damage: 2, speed: 70,
    phases: [
      { hpBelow: 1.00, behaviors: [{ type: 'chase', speed: 70 }] },
      { hpBelow: 0.66, message: '👤 Der Slenderman verschwindet im Nebel …', behaviors: [{ type: 'chase', speed: 55 }, { type: 'teleport', interval: 4, distance: 280 }] },
      { hpBelow: 0.33, message: '👤 Der Slenderman ruft seine Diener!', behaviors: [{ type: 'teleport', interval: 3.2, distance: 320 }, { type: 'summon', interval: 6, enemy: 'boggart', count: 2, max: 4 }] }
    ] };
}
