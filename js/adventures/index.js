/**
 * index.js – Zweck: Register aller Abenteuer (Reihenfolge = Reihenfolge im Menü und beim Freischalten).
 * Neues Abenteuer: Datei anlegen, hier importieren und in ADVENTURES eintragen.
 */
import { validateAdventure, adaptAdventure } from './loader.js';
import { paris } from './paris.js';
import { london } from './london.js';
import { aegypten } from './aegypten.js';
import { weltraum } from './weltraum.js';

export const ADVENTURES = [paris, london, aegypten, weltraum].map(adaptAdventure).filter(validateAdventure);   // defekte Abenteuer werden ausgefiltert
