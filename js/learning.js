/**
 * learning.js – Zweck: Lernaufgaben, eingebettet in die Boggart-Geschichte.
 * Mathe wird zufällig erzeugt, die übrigen Themen kommen aus einem Pool.
 */
const POOL = {
  geografie: [
    { story: 'Ein Boggart hat den Eiffelturm-Schlüssel geklaut!', q: 'Wie heißt die Hauptstadt von Frankreich?', a: 'Paris', w: ['Lyon', 'Berlin'] },
    { story: 'Ein Boggart versteckt sich im Nebel.', q: 'Wie heißt die Hauptstadt von England?', a: 'London', w: ['Madrid', 'Rom'] }
  ],
  deutsch: [
    { story: 'Ein Boggart hat Buchstaben vertauscht!', q: 'Welches Wort ist richtig?', a: 'Haus', w: ['Huas', 'Hauß'] },
    { story: 'Der Boggart klaut Buchstaben!', q: 'Welches Wort ist richtig?', a: 'Sonne', w: ['Sone', 'Sonnne'] }
  ],
  sachkunde: [
    { story: 'Ein Boggart spuckt Schleim auf eine Pflanze.', q: 'Was brauchen Pflanzen zum Wachsen?', a: 'Licht und Wasser', w: ['Nur Schokolade', 'Stinkwolken'] },
    { story: 'Ein Boggart verirrt sich im Dschungel.', q: 'Welches Tier ist ein Säugetier?', a: 'Elefant', w: ['Frosch', 'Adler'] }
  ]
};
const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

export class Learning {
  /**
   * @param {string} topic mathe|deutsch|geografie|sachkunde
   * @returns {{story:string,question:string,answers:string[],correct:string}}
   */
  static createTask(topic) {
    if (topic === 'mathe') {
      const a = 3 + Math.floor(Math.random() * 8), b = 2 + Math.floor(Math.random() * 8), s = a + b;
      return { story: `Ein Boggart hat ${a} Käse gestohlen und später noch ${b}.`, question: 'Wie viele sind es insgesamt?',
               answers: shuffle([s, s + 1, s - 2].map(String)), correct: String(s) };
    }
    const t = POOL[topic][Math.floor(Math.random() * POOL[topic].length)];
    return { story: t.story, question: t.q, answers: shuffle([t.a, ...t.w]), correct: t.a };
  }
}
