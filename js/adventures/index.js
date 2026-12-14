/**
 * index.js – Zweck: ADVENTURE-LISTE. Verknüpft je EINE Story-Datei mit EINER Level-Datei.
 * Neues Abenteuer: js/stories/<id>.story.js + js/levels/<id>.level.js anlegen, hier importieren und eintragen.
 * Reihenfolge = Menü und Freischaltung. Fehlerhafte Einträge werden ausgefiltert (Meldung in der Konsole).
 */
import { validateAdventure } from './loader.js';
import { parisStory } from '../stories/paris.story.js';
import { parisLevel } from '../levels/paris.level.js';
import { londonStory } from '../stories/london.story.js';
import { londonLevel } from '../levels/london.level.js';
import { aegyptenStory } from '../stories/aegypten.story.js';
import { aegyptenLevel } from '../levels/aegypten.level.js';
import { weltraumStory } from '../stories/weltraum.story.js';
import { weltraumLevel } from '../levels/weltraum.level.js';
import { schatzStory } from '../stories/schatz.story.js';
import { schatzLevel } from '../levels/schatz.level.js';
import { kampfStory } from '../stories/kampf.story.js';
import { kampfLevel } from '../levels/kampf.level.js';
import { plattformStory } from '../stories/plattform.story.js';
import { plattformLevel } from '../levels/plattform.level.js';
import { schluchtStory } from '../stories/schlucht.story.js';
import { schluchtLevel } from '../levels/schlucht.level.js';
import { tunnelStory } from '../stories/tunnel.story.js';
import { tunnelLevel } from '../levels/tunnel.level.js';
import { schattenStory } from '../stories/schatten.story.js';
import { schattenLevel } from '../levels/schatten.level.js';

export const ADVENTURE_LIST = [
  { id: 'paris',    story: parisStory,    level: parisLevel },
  { id: 'london',   story: londonStory,   level: londonLevel },
  { id: 'aegypten', story: aegyptenStory, level: aegyptenLevel },
  { id: 'weltraum', story: weltraumStory, level: weltraumLevel },
  { id: 'schatz',   story: schatzStory,   level: schatzLevel, alwaysOpen: true },   // Technik-Demo (Wasser, Kamera): immer wählbar
  { id: 'kampf',    story: kampfStory,    level: kampfLevel, alwaysOpen: true },    // Technik-Demo (Kampfdrache, Projektile, PlayerSpawner)
  { id: 'plattform', story: plattformStory, level: plattformLevel, alwaysOpen: true },   // Demo: Riesendrache + alle Plattformtypen
  { id: 'schlucht',  story: schluchtStory,  level: schluchtLevel,  alwaysOpen: true },   // Demo: Winddrache (Gleiten)
  { id: 'tunnel',    story: tunnelStory,    level: tunnelLevel,    alwaysOpen: true },   // Demo: Schrumpfdrache (Kriechtunnel)
  { id: 'schatten',  story: schattenStory,  level: schattenLevel,  alwaysOpen: true }    // Bosslevel: Der Schatten im Traumwald
];
/** Laufzeit-Abenteuer: { id, title, story, level } */
export const ADVENTURES = ADVENTURE_LIST.map(e => ({ id: e.id, title: e.story.title, story: e.story, level: e.level, alwaysOpen: !!e.alwaysOpen })).filter(validateAdventure);
