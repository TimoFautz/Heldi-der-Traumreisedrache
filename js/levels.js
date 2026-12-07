/**
 * levels.js – Zweck: Daten der Level inkl. Geschichte (Dialoge, Szenen-IDs, Layout).
 * Neue Dialogzeilen/Audio: einfach `audio: 'assets/audio/datei.mp3'` eintragen.
 */
const LAYOUT = {
  width: 2400,
  // Höhen ("above") = Abstand über dem Boden – unabhängig von der Bildschirmgröße
  platforms: [{ x: 420, above: 80, w: 140 }, { x: 800, above: 130, w: 140 }, { x: 1300, above: 90, w: 160 }, { x: 1800, above: 140, w: 140 }],
  cheese: [[470, 110], [850, 160], [1100, 20], [1350, 120], [1850, 170]],   // 5 Käse [x, Höhe über Boden]
  boggarts: [[700, 1000], [1000, 1250], [1500, 1750], [2000, 2250]]          // Patrouille [minX, maxX]
};
const line = (speaker, text) => ({ speaker, text, audio: null });

function makeLevel(id, name, sky, ground, topic, hello) {
  return {
    id, name, sky, ground, topic, layout: LAYOUT, introScene: `flug-${id}`, outroScene: `rueck-${id}`,
    intro: [line('Heldi', hello), line('Jonah', 'Wow! Aber… ich habe ein bisschen Angst.'),
      line('Heldi', 'Ich bin bei dir. Die Boggarts haben dem Händler 5 Käse geklaut. Hol sie dir zurück und bring sie zu ihm!')],
    hint: n => [line('Händler', `Mir fehlen noch ${n} Käse! Such weiter, ihr zwei.`)],
    outro: [line('Händler', 'Alle 5 Käse! Vielen Dank, ihr Helden!'), line('Jonah', 'Wir haben es geschafft. Gar nicht mehr so gruselig!'),
      line('Heldi', 'Sehr mutig, Jonah. Jetzt noch ein Rätsel vom Händler, dann fliegen wir heim.')]
  };
}
export const LEVELS = [
  makeLevel(1, 'Frankreich', '#6aa9ff', '#4a8f3c', 'geografie', 'Hallo Jonah! Heute fliegen wir nach Frankreich!'),
  makeLevel(2, 'London', '#8b93a8', '#555b6e', 'mathe', 'Hallo Jonah! Heute besuchen wir London!'),
  makeLevel(3, 'Ägypten', '#f4c76a', '#d9a441', 'deutsch', 'Hallo Jonah! Heute geht es zu den Pyramiden!'),
  makeLevel(4, 'Dschungel', '#2f8f5b', '#1f5e2e', 'sachkunde', 'Hallo Jonah! Heute tauchen wir in den Dschungel ein!'),
  makeLevel(5, 'Weltraum', '#12083a', '#4b3f8f', 'mathe', 'Hallo Jonah! Heute fliegen wir ins Weltall!')
];
