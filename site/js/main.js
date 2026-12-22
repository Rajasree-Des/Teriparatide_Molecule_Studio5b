import * as art from './art.js';
import { initStory } from './story.js';
import { initDial } from './dial.js';
import { initMolecule } from './molecule3d.js';
import { hasWebGL } from './three-common.js';
import { loadManifest, film } from './seq.js';
import { initAgeSlider, initBalance, initTiming, glowName, heroParallax, boneFilm } from './widgets.js';

const q = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still');
const motion = !reduce && !!window.gsap && !!window.ScrollTrigger;
if (motion) document.documentElement.classList.add('motion');
const $ = s => document.querySelector(s);
glowName(document.querySelector('main'));
glowName(document.querySelector('footer'));
heroParallax(document.querySelector('.hero-mol'));

// Drawn versions: shown until (or unless) the generated images load.
art.drawFall($('#art1 .art-fallback'));
art.drawDive($('#art2 .art-fallback'));
art.drawSite($('#art3 .art-fallback'));
art.drawMoleculeFallback($('#molecule-fallback'));
const lattice2d = art.drawLatticeFallback($('#lattice-fallback'));
art.drawDose($('#art6 .art-fallback'));
art.drawClimb($('#art8 .art-fallback'));

// Generated images: use them only if the file exists.
const loadImg = img => new Promise(res => {
  const probe = new Image();
  probe.onload = () => { img.src = img.dataset.src; img.classList.add('ready'); res(true); };
  probe.onerror = () => { img.remove(); res(false); };
  probe.src = img.dataset.src;
});
await Promise.all([...document.querySelectorAll('img.ai')].map(async img => {
  const ok = await loadImg(img);
  const box = img.closest('.scene-art');
  if (ok && !img.classList.contains('ai-2') && box.id !== 'art6') box.classList.add('has-img');
}));

const webgl = hasWebGL();
if (webgl) document.documentElement.classList.add('has-webgl');
const safe = p => p.catch(err => { console.warn('3D unavailable, using 2D', err); return null; });
const [molecule, lattice3d, bg] = await Promise.all([
  webgl ? safe(initMolecule($('#molecule-3d'))) : null,
  null, // dial bone is now real footage (boneFilm), not a 3D lattice
  null, // the procedural backdrop is retired: the Gemini specimen and films carry the opening
]);
if (webgl && !molecule) document.documentElement.classList.remove('has-webgl');
if (bg) { document.documentElement.classList.add("has-bg3d"); window.__bg = bg; }

// Gemini films (scroll-scrubbed frame sequences). Motion only; stills and drawings cover the rest.
const films = {};
if (motion) {
  await loadManifest();
  // Spotlight inside the crews film: darken everything except the crew being introduced.
  // Positions are in the 800x450 frame: the teal builder row, the pink demolition cell.
  const spot = { target: null, a: 0, x: 0, y: 0 };
  const SPOTS = { build: [285, 258, 150], demo: [629, 244, 125] };
  window.__spot = spot;
  const crewsOverlay = (g, { x, y, s, W, H }) => {
    const t = spot.target && SPOTS[spot.target];
    spot.a += ((t ? 1 : 0) - spot.a) * .08;
    if (t) { spot.x += (t[0] - spot.x) * .12; spot.y += (t[1] - spot.y) * .12; spot.r = t[2]; }
    if (spot.a < .01) return;
    const k = s * (window.__seqW || 800) / 800; // spot positions are authored on an 800px-wide frame
    const cx = x + spot.x * k, cy = y + spot.y * k, r = (spot.r || 140) * k;
    const grad = g.createRadialGradient(cx, cy, r * .55, cx, cy, r * 1.6);
    grad.addColorStop(0, 'rgba(5,7,11,0)');
    grad.addColorStop(1, `rgba(5,7,11,${(.78 * spot.a).toFixed(3)})`);
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
  };
  // On narrow screens the crop is tight, so the framing glides to the crew being introduced.
  let fx = .5;
  const crewsFocus = () => {
    const t = innerWidth / innerHeight > 1.15 ? .55 : spot.target === 'build' ? .3 : spot.target === 'demo' ? .72 : .5;
    fx += (t - fx) * .06;
    return [fx, .5];
  };
  const wideFit = () => (innerWidth / innerHeight > 1.15 ? 'contain' : 'cover');
  const opts = {
    fall: { focus: [.42, .5] }, flyin: { focus: [.38, .5] }, crews: { focus: crewsFocus, overlay: crewsOverlay, fit: wideFit },
    thinning: { focus: [.5, .5], fit: wideFit }, molecule: {}, journey: {}, docking: {}, climb: { focus: [.4, .5] },
  };
  document.querySelectorAll('canvas[data-film]').forEach(c => {
    const f = film(c, c.dataset.film, opts[c.dataset.film]);
    if (f) films[c.dataset.film] = Object.assign(f, { el: c, spot });
  });
}

await loadManifest();
const boneView = boneFilm($('#dial-film'));
initDial({ lattice: boneView || lattice2d, motion });
initStory({ motion, molecule, bg, films });

// Hands-on pieces work in every mode (they move only when the reader moves them).
if (!motion) await loadManifest();
initAgeSlider($('#years'));
initBalance($('#balance'));
initTiming($('#timing'));

// The science panel changes the page height: re-measure the pinned scenes below it.
document.querySelectorAll('details.science').forEach(d => d.addEventListener('toggle', () => {
  if (window.ScrollTrigger) requestAnimationFrame(() => window.ScrollTrigger.refresh());
}));
