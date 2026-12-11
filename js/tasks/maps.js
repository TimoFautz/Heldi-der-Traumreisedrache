/**
 * maps.js – Zweck: vereinfachte Karten für die Aufgabe "mapClick" (reine Daten, SVG-Polygone im viewBox-Koordinatensystem).
 * Neue Karte: Eintrag in MAPS (id, viewBox, regions mit label + points). Regionen sind bewusst grob (kindgerecht, keine Landkarte).
 */
const R = (label, color, points) => ({ label, color, points });
export const MAPS = {
  europe: { name: 'Europa', viewBox: '0 0 100 80', sea: '#bfe3ff', regions: {
    ireland:    R('Irland', '#a5d6a7', '12,26 17,25 19,30 16,35 11,34'),
    uk:         R('Großbritannien', '#ce93d8', '22,20 28,16 31,22 29,28 33,33 30,38 24,37 21,31 24,27'),
    scandinavia:R('Skandinavien', '#90caf9', '40,4 52,2 55,10 51,20 45,24 38,18'),
    portugal:   R('Portugal', '#ffcc80', '6,56 11,55 12,66 8,70 5,64'),
    spain:      R('Spanien', '#ef9a9a', '11,55 24,53 34,56 36,63 30,70 18,72 12,66'),
    france:     R('Frankreich', '#fff59d', '27,38 35,34 42,37 45,43 43,50 38,54 34,56 24,53 21,46 25,42'),
    germany:    R('Deutschland', '#b0bec5', '42,26 52,25 56,31 55,40 50,44 45,43 42,37 41,31'),
    poland:     R('Polen', '#f48fb1', '56,25 66,26 68,33 64,40 56,40 55,31'),
    italy:      R('Italien', '#80cbc4', '46,48 52,46 57,50 54,56 58,63 62,70 58,72 54,66 50,58 46,53')
  } }
};
