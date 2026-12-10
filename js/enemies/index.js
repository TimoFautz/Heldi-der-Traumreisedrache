/**
 * index.js – Zweck: Gegnertypen anmelden. NEUER GEGNER = Klassendatei + eine register()-Zeile hier.
 */
import { enemyRegistry } from './registry.js';
import { Boggart } from './Boggart.js';
import { Bearwolf } from './Bearwolf.js';

enemyRegistry.register('boggart', Boggart).register('bearwolf', Bearwolf);
export { enemyRegistry };
