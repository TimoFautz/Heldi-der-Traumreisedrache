/**
 * scenes.js – Zweck: Eigenständige Zwischensequenzen (Hin-/Rückflug) als Szenen.
 * Die Übergangslogik ist fertig; eigene Animation später: `media: 'assets/video/flug-1.mp4'`.
 * Ohne media wird ein Platzhalterbild gezeigt (Weiter per Tipp oder automatisch nach 4 s).
 */
import { LEVELS } from './levels.js';
export const SCENES = {};
LEVELS.forEach(l => {
  SCENES['flug-' + l.id] = { title: `Animation: Flug nach ${l.name}`, emoji: '✈️', color: l.sky, media: null };
  SCENES['rueck-' + l.id] = { title: `Animation: Rückflug aus ${l.name}`, emoji: '🏠', color: '#3a2d7a', media: null };
});
const $ = id => document.getElementById(id);

export class SceneManager {
  /** Spielt Szene `id` im Screen "scene" ab. @returns {Promise<void>} löst nach Ende/Überspringen auf */
  play(id) {
    return new Promise(done => {
      const s = SCENES[id], video = $('scene-video'), cv = $('scene-canvas'), ctx = cv.getContext('2d');
      let finished = false, timer = null;
      const end = () => { if (finished) return; finished = true; clearTimeout(timer); video.pause(); $('scene-skip').onclick = null; done(); };
      $('scene-title').textContent = s.title; $('scene-skip').onclick = end;
      video.classList.toggle('hidden', !s.media); cv.classList.toggle('hidden', !!s.media);
      if (s.media) { video.src = s.media; video.onended = end; video.onerror = end; video.play().catch(end); return; }
      ctx.fillStyle = s.color; ctx.fillRect(0, 0, 480, 270);          // Platzhalterbild
      ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.fillText(s.emoji, 240, 150);
      ctx.fillStyle = '#fff'; ctx.font = '22px sans-serif'; ctx.fillText('Platzhalter', 240, 230); ctx.textAlign = 'left';
      timer = setTimeout(end, 4000);
    });
  }
}
