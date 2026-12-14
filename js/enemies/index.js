/**
 * index.js – Zweck: Gegnertypen anmelden. NEUER GEGNER = Klassendatei + eine register()-Zeile hier.
 */
import { enemyRegistry } from './registry.js';
import { Boggart } from './Boggart.js';
import { Bearwolf } from './Bearwolf.js';
import { Slenderman } from './Slenderman.js';

enemyRegistry.register('boggart', Boggart).register('bearwolf', Bearwolf).register('slenderman', Slenderman);
export { enemyRegistry };
