# Heldi – Der Traumreisedrache
Statisch: HTML5, CSS3, Vanilla-JS (ES-Module), Canvas. Start: `python3 -m http.server` → http://localhost:8000 (`?debug` = Live-Physikpanel).

## Datengetriebene Architektur: Story ⟂ Level
| Datei | Inhalt | Erzeugt mit |
|---|---|---|
| `js/stories/<id>.story.js` | NUR Geschichte: Dialoge, Erzähltexte, Cutscenes, Lernfrage, Figuren, Hintergrundbilder der Szenen | von Hand (Vorlage `_template.story.js`) |
| `js/levels/<id>.level.js` | NUR Gameplay: Größe, Plattformen, Objekte, Mission (collect/reach), Zauber, Bodenfarbe | Level-Editor (Export) |
| `js/adventures/index.js` | `ADVENTURE_LIST`: verknüpft je EINE Story mit EINER Level-Datei | von Hand (1 Eintrag) |

**Neues Abenteuer:** 1. Story-Datei anlegen · 2. Level im Editor bauen, exportieren, als `.level.js` speichern · 3. beide in `js/adventures/index.js` importieren und in `ADVENTURE_LIST` eintragen. Die Konsole meldet Fehler/Warnungen (fehlende Felder, Lernfrage nicht aus der Geschichte ableitbar, Level ohne Händler/Ziel …).

Ablauf pro Abenteuer (`story.js`): Begrüßung → [Reise-Aufgabe] → Flug (+Erklärung) → Problem → Level → Abschluss → [Lernfragen] → Rückflug → Verabschiedung → Belohnung.

## Lernaufgaben (modular, `js/tasks/`)
In der Story: `learningEvents: [{ phase, type, … }]` – beliebig viele. `phase`: `beforeFlight` · `afterFlight` · `afterProblem` · `afterGameplay` (Standard) · `afterReturn`. Optional je Ereignis: `title`, `say` (Heldi stellt die Aufgabe vor).
| type | Daten | Besonderheit |
|---|---|---|
| `multipleChoice` | `question`, `answers[]`, `correctAnswer` (Index), `explanation?` | Antworten gemischt, grün/rot-Feedback |
| `numberInput` | `prompt`, `facts[{label,value}]`, `answer` | Kind tippt selbst (Zahlenfeld/Tastatur), keine Hinweise |
| `mapClick` | `prompt`, `map: 'europe.svg'`, `target: 'FR'`, `difficulty: 'easy'\|'medium'\|'hard'`, `preview?: true` | echte SVG-Karte aus `assets/maps/` (siehe unten) |
**Neuer Typ** (Bild anklicken, Drag & Drop, Sortieren, Zuordnen …): Klasse von `Task` ableiten (`validate`, `answerText`, `mount`, `destroy`) und in `tasks/index.js` mit `register('name', Klasse)` anmelden. Die Prüfung beim Laden meldet unbekannte Typen/Phasen, ungültige Daten und Aufgaben, deren Antwort in keinem Dialog vorkommt (nicht aus der Geschichte ableitbar). Belohnung: Sterne/Punkte nach Anteil der beim 1. Versuch richtigen Aufgaben. `sceneManager.js` zeigt immer nur EINE Szene.

## Karten (mapClick) – SVG statt Polygone
- Karten sind **SVG-Dateien in `assets/maps/`** (`europe.svg`, `world.svg`, `africa.svg`), im JavaScript stehen keine Länderformen/-listen. Jedes Land ist ein Element mit `id` (ISO-Code) und `data-name`; `mapLoader.js` liest sie dynamisch aus (Pfade, Gruppen `<g>` und Polygone). **Neue Karte = neue SVG-Datei** (Ziel im Event: `map: 'asia.svg', target: 'JP'`), kein Code nötig.
- Deutsche Namen: `assets/maps/names.de.json` (ID → Name, optional mit Artikel). Fehlt ein Name, gilt `data-name`.
- **Schwierigkeit** (`MAP_CONFIG.difficulty`): `easy` bunte Länder + dauerhafte große Namen · `medium` Namen beim Antippen/Hover · `hard` nur Formen. **`preview: true`**: Ziel leuchtet vor der Aufgabe auf und nennt seinen Namen.
- **Lehrreiche Rückmeldung:** "Das ist Spanien. Frankreich liegt nordöstlich davon." (Richtung aus den SVG-Geometrien). Zoom (＋ − ⟲) und Verschieben für kleine Länder auf dem Handy.
- **Farben zentral:** `MAP_CONFIG.theme` in `config.js`. Credits: `js/credits.js` (Hauptmenü → Einstellungen → Credits; kleine Namensnennung unter jeder Karte).
- **Karten erzeugen:** `node tools/geojson2svg.mjs <amCharts-geodata.js> assets/maps/<name>.svg [--bbox …]` und `python3 tools/make_names_de.py`. Offizielle SVG-Dateien von amcharts.com lassen sich einfach in `assets/maps/` ersetzen, solange ihre Länder `id` + `data-name` haben.

## Gameplay-Systeme (generisch)
- **Hindernisse/Wände/Plattformen** (`physics.js`): blockieren nur, kein Schaden, kein Rückstoß. Plattform mit `oneWay` ist von unten durchlässig.
- **Lebenspunkte**: `PLAYER_CONFIG.maxHp` (Level: `maxHp`), 1 s Unverwundbarkeit + Blinken (`invulnTime`). Bei 0 HP: "Mission fehlgeschlagen" → Neustart oder letzter Kontrollpunkt.
- **Schaden nur von Gefahren**: Gegner (`damage`) und Fallen (`hazards`). Missionsobjekte (Käse, Glocke, Traumsand) sind nie schädlich.
- **Gegner** (`js/enemies/`): Basisklasse `Enemy` (Position, Physik, HP, Schaden, Blinken), Verhalten in `behave()`. Typen: `boggart`, `bearwolf` (patrouilliert → entdeckt → verfolgt). **Neuer Gegner** = Klasse + eine Zeile `enemyRegistry.register('name', Klasse)` in `enemies/index.js`; Level nutzen ihn per `{ type: 'name', x, y }`, der Editor listet ihn automatisch.

## 2D-Welt, Kamera, Wasser, Fähigkeiten
- **Kamera** (`game.js`: `camTarget`, `updateCamera`, `snapCamera`; alle Werte in `CAMERA_CONFIG`, `config.js`): Stillstand → Heldi in der Bildmitte (50 %); Bewegung → kleiner Blick voraus (Heldi bleibt bei 40–60 %: `lookAheadDistance` 150 px, höchstens `lookAheadMax` = 10 % der Bildbreite); Richtungswechsel → sanftes Umschwenken (`directionChangeSmoothing`); Stopp → sanft zurück zur Mitte (`returnToCenterSmoothing`). Gemessen wird die TATSÄCHLICHE Geschwindigkeit (nicht die gedrückte Taste); `stopThreshold` (5 px/s) + `stopDelay` (0,15 s) verhindern Flackern bei Mini-Bewegungen. **Beim Zielen** (`aimingStabilization`) entsteht kein Versatz aus Lauf- oder Zielrichtung; der Blickversatz wird sanft zur Mitte abgebaut, damit Heldi und Gegner im Bild bleiben – die Zielrichtung hängt nie von der Kamera ab. Levelgrenzen klemmen die Kamera (Heldi darf dort von der Mitte abweichen). Vertikal (Springen, Klettern, Fallen, Tauchen, Fliegen) unverändert. Alle Glättungen sind bildratenunabhängig.
- **Wasser** (`water: [{ x, y, w, h, requires? }]` im Level, Editor-Werkzeug "Wasser"): die Zone fordert eine FÄHIGKEIT (Standard `underwater`). Mit Fähigkeit: schwimmen/tauchen (Neigen = links/rechts, halten/tippen = aufwärts, langsamer und fast schwerelos). Ohne: Heldi wird an die Oberfläche gedrückt (kein Tauchen), kann aber am Rand herausspringen.
- **Fähigkeiten** (`effects.js` → `grantAbility`): Zauber gewähren Fähigkeiten (`underwater`, `speedBoost`, `glide` …). Engine und Levelobjekte fragen nur `player.hasAbility('…')`, nie Zaubernamen. Neuer Zauber = Eintrag in `spells.js` mit `{ type: 'grantAbility', ability: '…' }`.
- **Testlevel** "Der versunkene Schatz" (`schatz.story.js` + `schatz.level.js`, immer wählbar): hoher Aufstieg mit Traumsand, Wasserbecken, Unterwasserhöhle, Schatz nur mit Wasserdrache erreichbar.

## Zauber: Aufladen → Aktivieren → Anwenden
Zustandsmaschine (`js/spellManager.js`, unabhängig von konkreten Zaubern): **CHARGING** (Traumsand sammeln) → **READY** (genug Traumsand, noch nichts aktiv) → **ACTIVE** (Verwandlung läuft, Countdown) → **EXPIRED** (alle Effekte zurückgesetzt, erneut aufladen; direkt wieder READY, wenn das Traumsand schon reicht).
- **Aktivieren** (nur die Verwandlung): Desktop **R einmal drücken** · Handy **Gerät schütteln** (Handys ohne Bewegungssensor bekommen einen "Aktivieren"-Button). Kostet `cost` Traumsand, Dauer `duration` (ms) – beides pro Zauber in `spells.js`.
- **Passive Fähigkeiten** (`effects`: tauchen, gleiten, Größe, Sprint …) wirken NUR im Zustand ACTIVE und verschwinden danach; Heldi wird wieder normal (bei Größenwechsel ohne in Wänden stecken zu bleiben).
- **Aktive Fähigkeit** (`active`, optional: Feuerball, Wasserschub, Luftsprung …) per **Slingshot** (Wirkung zeigt ENTGEGEN der Zugrichtung), nur im Zustand ACTIVE: Desktop **linke Maustaste drücken → ziehen → loslassen** (R muss nicht gehalten werden) · Handy **Finger auflegen → ziehen → loslassen**. Kurzes Tippen bleibt ein Sprung, Ziehen löst nie einen Sprung aus. Endet der Zauber beim Zielen, wird die Eingabe abgebrochen. Beim Zielen läuft die Zeit langsamer (`MAGIC_CONFIG.aimTimeScale`). Pause stoppt den Countdown.
- **Architektur:** `input.js` (kennt keine Zauber) → `consumeActivate()` / `consumeMagic()` → `game.js` → `SpellManager.activateSpell()` bzw. `useActiveAbility(direction, strength)` → aktuelle Fähigkeit `ability.activate(...)` (`js/abilities/`). Neue Wirkung = Klasse + `register()`.
- **Formen:** Kampfdrache (aktiv: Feuerball) · Wasserdrache (passiv: tauchen/atmen, aktiv: Wasserschub) · Winddrache (passiv: gleiten, aktiv: Luftsprung, nur in der Luft) · Schrumpfdrache / Riesendrache (passiv: klein / groß) · Blitzdrache (passiv: Sprint).

## Fähigkeiten, Plattformen, Bosse
- **Fähigkeiten statt Zaubernamen:** Zauber gewähren Fähigkeiten (`grantAbility`, nur während ACTIVE); die Engine fragt nur `hasAbility('glide' | 'grow' | 'shrink' | 'underwater' | …)`. **Winddrache** = `glide` (in der Luft nur noch `glideFall` px/s Fallgeschwindigkeit), **Schrumpfdrache** = `shrink`, **Riesendrache** = `grow` (+ höherer Sprung). Größenfaktoren: `ABILITY_SCALES` in `config.js`; die Kollisionsbox skaliert mit, Vergrößern nur mit Platz (kein Einklemmen).
- **Plattformsystem** (`js/platforms/`): Typregister wie bei Gegnern. Level: `{ type, x, y, w, h, … }` mit `solid` · `oneWay` · `breakable` (`breakDelay`, `respawnTime`) · `moving` (`path`, `speed`) · `auto` (`axis`, `distance`, `speed`) · `pushable` (`requires: 'grow'`, `pushHeight`: wird von unten nach oben gedrückt, wenn Heldi die Fähigkeit hat). Neuer Typ = Klasse (mit `static props` für den Editor) + eine `register()`-Zeile in `platforms/index.js`; der Editor zeigt Typ und passende Felder automatisch.
- **Bossmission** (`type: 'boss'`, `target: 'slenderman'`): endet NUR, wenn `boss.hp <= 0`. Bosse (`enemies/Boss.js`): Phasen als Daten (`hpBelow`, `behaviors`), Verhaltensbausteine in `bossBehaviors.js` (`chase`, `teleport`, `summon`). Slenderman: 3 Phasen (verfolgen → teleportieren → Diener rufen). HUD: Bossname + Lebensleiste. Neuer Boss/neue Phase/neues Verhalten = Daten bzw. ein Eintrag.
- **Demo-Abenteuer:** Die Plattformwiese (grow + alle Plattformtypen), Die tiefe Schlucht (glide), Der Kriechtunnel (shrink), **Der Schatten im Traumwald** (Bosslevel).

## Kampfmodus, Projektile, Spawner
- **Kampfdrache** (`spells.js`): aktive Magie `shoot` → Feuerball in die Wirkrichtung der einheitlichen Magie-Eingabe (siehe oben).
- **Projektilsystem** (`js/projectiles/`): Definitionen als reine Daten in `defs.js` (`team`, `speed`, `damage`, `gravity`, `life`, `pierce`, optionale Haken `update`/`onHit`). Regeln nur nach Team: `player`-Projektile treffen Gegner und **nie Heldi**, `enemy`-Projektile treffen Heldi (Schaden, Rückstoß, Unverwundbarkeit); alle enden an Hindernissen. Neues Projektil = Eintrag in `defs.js` (Eis, Sternenmagie, Bossangriff …).
- **Schießende Gegner** (jeder Gegnertyp): im Level `{ type: 'boggart', canShoot: true, shootCooldown: 3000, projectile?: 'slimeProjectile' }` (Editor: Felder am Gegner) – erkennen → zielen (❗) → schießen.
- **PlayerSpawner**: Editor-Werkzeug, Leveldatei `playerSpawn: { x, y }`; Heldi startet exakt dort.
- Demo: Abenteuer "Die Schleimschlacht" (`kampf.story.js` + `kampf.level.js`).
- **Kartenbeschriftung (mobile first):** Namen sind mindestens `MAP_CONFIG.labelMinPx` (15 px) groß – unabhängig von Kartengröße und Zoom –, weiß mit schwarzer Umrandung (`labelStyle: 'outline'`) oder auf dunklem Namensschild (`'plate'`). Beim Zoomen/Drehen werden die Namen neu verteilt.

## Checkpoints & Zauber-Ressourcen (frustfrei, ohne Softlocks)
- **Checkpoints** (Editor-Objekt "Checkpoint"): Berührung speichert Position, Missionsfortschritt (z. B. gesammelte Käse), Lebenspunkte, Punkte, Traumsand und Zauberstatus (inkl. Restzeit). Bei 0 Lebenspunkten gibt es KEINEN Level-Neustart: Respawn am letzten Checkpoint, sonst am Levelstart (Lebenspunkte mindestens `respawnMinHp`, danach kurze Unverwundbarkeit). Freiwilliger Neustart: Pause-Menü.
- **Traumsand ist erneuerbar** – ein Zauber ist im Level mehrfach nutzbar. Aufladeverfahren stehen in `js/recharge.js` (getrennt von der Zauberlogik), Auswahl im Level: `recharge: ['sandRespawn', { type: 'enemySand', amount: 10 }]`.
  - `sandRespawn` (Standard): Sand erscheint nur neu, wenn ALLE Sandobjekte eingesammelt sind UND kein Zauber aktiv ist UND kein Zauber bereit ist (kurze Verzögerung, Meldung "✨ Neuer Traumsand ist erschienen"). Weitere: `enemySand`, `checkpointSand`. Neue Mechanik = ein Eintrag in `RECHARGE`.
- **Garantie gegen Softlocks:** Die Level-Prüfung verlangt bei einem Zauber mindestens ein Sandobjekt und mindestens eine Mechanik mit `guaranteesRefill` – so ist ein für die Mission nötiger Zauber immer wieder beschaffbar. Zusätzlich: Notausgang, wenn Heldi unter einem Dach im Wasser ohne Fähigkeit festhängt.
- **HUD:** `✨ 35 / 50` · `✨ Bereit` · `✨ Aktiv` · `✨ Aufladen erforderlich` plus Zaubername (🌊 Wasserdrache).

## Level-Editor (nur Entwickler)
Hauptmenü → 🛠️ oben rechts → Passwort (`EDITOR_CONFIG.password` in `js/config.js`; reine Client-Sperre). Werkzeug wählen → Karte anklicken (Raster 32 px), Rechtsklick entfernt, ✋ verschiebt, "Level testen", "Level exportieren" (erzeugt `js/levels/<id>.level.js`). Bestehende Level lassen sich über "Abenteuer laden…" bearbeiten.
Neue Objekttypen: `js/editor/objectTypes.js`. Missionsarten/-felder/-regeln: `js/missions.js` (neuer Typ = ein Objekt). Zauber: `js/spells.js` + `js/effects.js` – erscheinen automatisch im Editor.

## Eigene Assets
Bilder `assets/images/<key>.png` (Keys stehen in Story/Level; plus heldi, jonah, boggart, room, menu-bg, logo). Fehlt eine Datei → Platzhalter. Videos: `flight: { media: 'assets/video/x.mp4' }` in der Story. Vertonung: `say('Heldi','…',{audio:'assets/audio/x.mp3'})`. Physik: `js/config.js`.
