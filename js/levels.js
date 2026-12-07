/**
 * levels.js – Zweck: Daten der Level (Titel, Ort, Farben, Spielfeld-Layout). Die Geschichte steht in story.js.
 * `lost` = Käse, die der Händler tatsächlich verloren hat (Rechenaufgabe: 5 - lost).
 */
const LAYOUT = {
  width: 2400,
  // "above" = Höhe über dem Boden – unabhängig von der Bildschirmgröße
  platforms: [{ x: 420, above: 80, w: 140 }, { x: 800, above: 130, w: 140 }, { x: 1300, above: 90, w: 160 }, { x: 1800, above: 140, w: 140 }],
  cheese: [[470, 110], [850, 160], [1100, 20], [1350, 120], [1850, 170]],
  boggarts: [[700, 1000], [1000, 1250], [1500, 1750], [2000, 2250]]
};
const lv = (id, title, place, to, landmark, sky, ground, lost) => ({ id, title, place, to, landmark, sky, ground, lost, layout: LAYOUT });
export const LEVELS = [
  lv(1, 'Der verschwundene Käse von Paris', 'Paris', 'nach Frankreich', 'Siehst du den Eiffelturm? Der steht in Paris, der Hauptstadt von Frankreich.', '#6aa9ff', '#4a8f3c', 3),
  lv(2, 'Der verschwundene Käse von London', 'London', 'nach England', 'Siehst du den Big Ben? Der steht in London, der Hauptstadt von England.', '#8b93a8', '#555b6e', 1),
  lv(3, 'Der verschwundene Käse von Ägypten', 'Ägypten', 'nach Ägypten', 'Siehst du die Pyramiden? Die stehen in Ägypten.', '#f4c76a', '#d9a441', 2),
  lv(4, 'Der verschwundene Käse im Dschungel', 'Dschungel', 'in den Dschungel', 'Hörst du die Papageien? Wir sind mitten im Dschungel.', '#2f8f5b', '#1f5e2e', 3),
  lv(5, 'Der verschwundene Käse im Weltraum', 'Weltraum', 'ins Weltall', 'Siehst du die Sterne? Wir sind im Weltraum.', '#12083a', '#4b3f8f', 2)
];
