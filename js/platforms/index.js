/** index.js – Zweck: Plattformtypen anmelden. NEUER TYP = Klasse in types.js (oder eigene Datei) + eine register()-Zeile hier. */
import { platformRegistry } from './registry.js';
import { SolidPlatform, OneWayPlatform, BreakablePlatform, MovingPlatform, AutoPlatform, PushablePlatform } from './types.js';
platformRegistry.register('solid', SolidPlatform).register('oneWay', OneWayPlatform).register('breakable', BreakablePlatform)
  .register('moving', MovingPlatform).register('auto', AutoPlatform).register('pushable', PushablePlatform);
export { platformRegistry };
