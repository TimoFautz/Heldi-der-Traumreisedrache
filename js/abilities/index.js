/** index.js – Zweck: aktive Fähigkeiten anmelden. NEUE WIRKUNG = Klasse + eine register()-Zeile hier. */
import { abilityRegistry } from './registry.js';
import { ShootAbility, DashAbility, AirJumpAbility, ToggleAbility, BuffAbility } from './types.js';
abilityRegistry.register('shoot', ShootAbility).register('dash', DashAbility).register('airJump', AirJumpAbility).register('toggle', ToggleAbility).register('buff', BuffAbility);
export { abilityRegistry };
