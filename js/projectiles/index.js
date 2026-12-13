/** index.js – Zweck: Projektiltypen aus defs.js anmelden (neue Typen: Eintrag in defs.js genügt). */
import { projectileRegistry } from './registry.js';
import { PROJECTILES } from './defs.js';
Object.entries(PROJECTILES).forEach(([type, def]) => projectileRegistry.register(type, def));
export { projectileRegistry };
