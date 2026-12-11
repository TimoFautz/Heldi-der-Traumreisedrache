/**
 * index.js – Zweck: Aufgabentypen anmelden. NEUER TYP = Klassendatei + eine register()-Zeile hier.
 */
import { taskRegistry } from './registry.js';
import { MultipleChoice } from './MultipleChoice.js';
import { NumberInput } from './NumberInput.js';
import { MapClick } from './MapClick.js';

taskRegistry.register('multipleChoice', MultipleChoice).register('numberInput', NumberInput).register('mapClick', MapClick);
export { taskRegistry };
