/**
 * config.js – Zweck: ALLE Physik-/Spielwerte an EINER Stelle.
 * Die Objekte sind absichtlich veränderbar: mit `index.html?debug` lassen sie sich live anpassen (debug.js).
 * Einheiten: Pixel der LOGISCHEN Spielwelt (nicht Bildschirm-Pixel) und Sekunden.
 *   Sprunghöhe  = jumpForce² / (2·gravity)        = 800² / 4000 = 160 px
 *   Flugzeit    = 2·jumpForce / gravity           = 0,8 s
 *   Sprungweite = moveSpeed · Flugzeit            = 420 · 0,8 = 336 px
 */
export const PLAYER_CONFIG = {
  moveSpeed: 420,        // Laufgeschwindigkeit (px/s)
  jumpForce: 800,        // Absprunggeschwindigkeit (px/s)
  gravity: 2000,         // Erdbeschleunigung (px/s²)
  maxFallSpeed: 1400,
  glideFall: 80,         // Fähigkeit 'glide': maximale Fallgeschwindigkeit in der Luft (px/s) – langsames Gleiten    // Fallgeschwindigkeits-Limit (px/s)
  analogTilt: false,     // false = Neigung wirkt wie Taste (volle Geschwindigkeit) -> Sprungweite immer gleich
  tiltDeadzoneDeg: 8,    // Neigung unter diesem Winkel = stehen bleiben
  tiltFullDeg: 30,       // nur bei analogTilt: Winkel für volles Tempo
  knockback: 80,         // Rückstoß bei Boggart-Treffer (px)
  boggartSpeed: 100,     // Boggart-Patrouille (px/s)
  maxHp: 5,              // Lebenspunkte (Level kann mit level.maxHp überschreiben)
  respawnMinHp: 3,       // nach dem Respawn mindestens so viele Lebenspunkte (verhindert Tod-Schleifen am Checkpoint)
  invulnTime: 1.0,       // Unverwundbarkeit nach Schaden (s) – Heldi blinkt
  knockbackSpeed: 640,   // Rückstoß-Impuls bei Gegnerschaden (px/s, klingt in ~0,3 s ab)
  // Wasser: mit Fähigkeit "underwater" schwimmen (langsam, fast schwerelos), sonst an die Oberfläche gedrückt
  swimSpeedFactor: 0.6, swimGravityFactor: 0.08, swimDrag: 2.5, swimUpAccel: 900, swimUpSpeed: 240, swimSink: 110, swimStroke: 300,
  floatSpeedFactor: 0.55, surfaceDepth: 18, surfacePull: 6, surfaceRise: 320, surfaceSink: 160,
  chaseSpeed: 360,       // fliehender Boggart (reach-Mission, px/s) – langsamer als moveSpeed, damit er einholbar bleibt
  chaseWaitDistance: 650 // liegt der Spieler weiter zurück, wartet der Boggart (px)
};
export const WORLD_CONFIG = {
  fixedStep: 1 / 120,    // feste Physik-Schrittweite (s) – gleiche Simulation auf jedem Gerät
  maxFrameTime: 0.1,     // längere Frames werden gekappt (z. B. nach Tab-Wechsel)
  logicalHeight: 450,    // logische Höhe der Spielwelt
  groundMargin: 60,      // Bodenhöhe von unten
  minViewW: 520          // mindestens so viel Welt in der Breite sichtbar (Hochformat-Handy)
};
/** Fähigkeit -> Größenfaktor von Heldi (Kollisionsbox skaliert mit). Mehrere Fähigkeiten multiplizieren sich. */
export const ABILITY_SCALES = { shrink: 0.5, grow: 1.6 };
/** Kamera: folgt Heldi horizontal (Vorausschau nur bei echter Bewegung, im Stand zentriert) und vertikal (Springen, Klettern, Fallen, Tauchen, Fliegen). */
export const CAMERA_CONFIG = {
  // Blick voraus: NUR bei tatsächlicher Bewegung (gemessene Geschwindigkeit), im Stand kehrt die Kamera sanft zur Bildmitte zurück
  lookAheadDistance: 150,        // so viele px schaut die Kamera in Bewegungsrichtung voraus (maximal)
  lookAheadMax: 0.10,            // …höchstens dieser Anteil der Bildbreite: 0.10 → Heldi bleibt bei 40–60 % der Bildbreite
  followSmoothing: 0.12,         // Kamera folgt der Zielposition (je 1/60-s-Schritt, 0..1; kleiner = weicher; bildratenunabhängig umgerechnet)
  lookSmoothing: 0.06,           // der Blick voraus baut sich beim Loslaufen so weich auf
  directionChangeSmoothing: 0.07, // Richtungswechsel: sanftes Umschwenken des Blicks von der alten zur neuen Seite
  returnToCenterSmoothing: 0.08, // Stillstand: sanft zurück zur Bildmitte (Blickversatz → 0)
  stopThreshold: 5,              // unter dieser Geschwindigkeit (px/s) gilt Heldi als stehend …
  stopDelay: 0.15,               // … wenn das so lange (s) anhält – kein Hin- und Herspringen bei winzigen Bewegungen
  aimingStabilization: true,     // beim Zielen (Slingshot): kein Versatz durch Laufrichtung/Zielrichtung, Blick wird sanft zur Mitte abgebremst
  aimSmoothing: 0.04,            // so langsam kehrt der Blickversatz beim Zielen zur Mitte zurück
  smoothingY: 0.08,              // vertikales Folgen (Springen, Klettern, Fallen, Tauchen, Fliegen)
  anchorY: 0.55,                 // Heldi sitzt auf dieser Höhe des Bildschirms (0 = oben, 1 = unten)
  lookDown: 0.1                  // beim Fallen/Tauchen nach unten voraus schauen (Faktor auf die Fallgeschwindigkeit)
};
/** Einheitliche Magie-Eingabe: halten → ziehen → loslassen (Wirkung zeigt ENTGEGEN der Zugrichtung, wie bei Angry Birds). */
export const MAGIC_CONFIG = {
  tapMs: 250,          // Berührung kürzer als das (ohne Ziehen) = Sprung; länger = Halten
  dragStart: 14,       // ab so vielen px Ziehen beginnt der Zielmodus
  minPull: 26,         // Richtungs-Zauber brauchen mindestens so viel Zug, sonst Abbruch
  maxPull: 150,        // Zuglänge (px) für volle Stärke
  aimTimeScale: 0.35   // Spielzeit-Tempo beim Zielen (1 = normal) – hilft Kindern beim Zielen
};
/** Zauber-/Traumsand-Werte (zentral anpassbar). */
export const SPELL_CONFIG = {
  sandValue: 5,          // Traumsand pro eingesammeltem Sandhäufchen
  shakeThreshold: 15,    // Beschleunigungssprung (m/s²) zwischen zwei Sensor-Events = "kräftiges Schütteln"
  expiredHold: 1.5,      // so lange bleibt der Zustand EXPIRED ("Zauber beendet") sichtbar, bevor wieder CHARGING/READY gilt
  sandRespawnDelay: 1.5, // (Standard der Mechanik sandRespawn, siehe recharge.js)
  shakeCooldown: 0.8     // Sekunden Pause zwischen zwei erkannten Schüttelbewegungen
};
/** Entwickler-Editor: Zugang und Raster. HINWEIS: reine Client-Sperre (steht im Quelltext) – kein echter Schutz. */
export const EDITOR_CONFIG = { enabled: true, password: 'GHtf', grid: 32, defaultWidth: 2400, defaultHeight: 450, groundMargin: 64 };

/**
 * Karten für die Aufgabe "mapClick" (js/tasks/MapClick.js). Die Karten selbst sind SVG-Dateien in assets/maps/ (Ländergrenzen NUR dort).
 * Farben und Schwierigkeitsstufen zentral hier einstellen.
 */
export const MAP_CONFIG = {
  dir: 'assets/maps/',               // SVG-Dateien (z. B. europe.svg, world.svg, africa.svg) – neue Karte = neue Datei, keine Codeänderung
  names: 'names.de.json',            // ISO-Code -> deutscher Ländername (reine Daten, siehe tools/make_names_de.py)
  labelMinArea: 0.0008,              // easy: Länder kleiner als dieser Anteil der Kartenfläche bekommen kein Dauer-Label (bleiben antippbar)
  labelFont: 0.034,                  // Mindestschrift der Labels als Anteil der Kartenbreite (große Schrift für Grundschulkinder)
  labelMinPx: 15,                    // Mobile First: Labels sind auf dem Bildschirm mindestens so groß (px) – unabhängig von Kartengröße und Zoom
  labelStyle: 'outline',             // 'outline' = weiße Schrift mit schwarzer Umrandung · 'plate' = Text auf dunklem Namensschild
  previewMs: 2600,                   // Dauer der Hervorhebung vor der Aufgabe (preview: true)
  theme: {
    sea: '#bfe3ff', neutral: '#dfe4f2', border: '#ffffff', borderWidth: 1.6,
    target: '#ffeb3b', correct: '#4cd964', wrong: '#ff5252', label: '#ffffff', labelOutline: '#000000', plate: 'rgba(0,0,0,0.72)',
    palette: ['#ff8a65', '#ffd54f', '#aed581', '#4dd0e1', '#9575cd', '#f48fb1', '#4db6ac', '#ffb74d', '#81c784', '#64b5f6']
  },
  difficulty: {                      // labels: 'always' = Namen dauerhaft · 'tap' = beim Antippen/Hover · 'none' = keine Beschriftung
    easy:   { colorful: true,  labels: 'always', fontScale: 1.0 },
    medium: { colorful: true,  labels: 'tap',    fontScale: 1.0 },
    hard:   { colorful: false, labels: 'none',   fontScale: 1.0 }
  }
};
