/** index.js – Zweck: aktive Fähigkeiten anmelden. NEUE WIRKUNG = Klasse + eine register()-Zeile hier. */
import { abilityRegistry } from './registry.js';
import { ShootAbility, DashAbility, AirJumpAbility } from './types.js';
abilityRegistry.register('shoot', ShootAbility).register('dash', DashAbility).register('airJump', AirJumpAbility);
export { abilityRegistry };
