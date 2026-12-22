// Scroll choreography: pinned scenes, beat-by-beat copy, the 3D fly-in, the dose journey.
import { diveLayer } from './art.js';

const BG_SCENES = ['s0', 's1', 's2', 's3'];

export function initStory({ motion, molecule, bg, films = {} }) {
  const bgScenes = films.flyin ? ['s0', 's1'] : BG_SCENES;
  const bar = document.querySelector('#progress span');
  const bgEl = document.getElementById('bg3d');
  const links = [...document.querySelectorAll('.chapters a')];
  const sections = [...document.querySelectorAll('.scene, #footer')];
  const wide = () => innerWidth / innerHeight > 1.15;

  // Active scene = the one spanning the middle of the screen (pin spacers included).
  let active = '';
  const setActive = id => {
    if (id === active) return;
    active = id;
    links.forEach(a => a.classList.toggle('active', a.dataset.ch === id));
    if (bg) {
      const on = bgScenes.includes(id);
      if (id !== 's2' || films.flyin) bgEl.style.opacity = on ? (id === 's1' ? .22 : 1) : 0;
      bg.setEnabled(on);
      if (id === 's0') bg.set({ x: wide() ? 5 : 0, y: wide() ? 0 : -3, z: wide() ? 19 : 24, crew: 0, thin: 0, spin: 1 });
    }
    if (films.crews) id === 's3' ? films.crews.play(10) : films.crews.stop();
  };
  const tick = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = `${(scrollY / Math.max(1, max)) * 100}%`;
    const mid = innerHeight / 2;
    for (const sec of sections) {
      const box = sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec;
      const r = box.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { setActive(sec.id); break; }
    }
  };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);

  if (!motion) {
    document.querySelectorAll('.ai-2.ready').forEach(i => i.classList.add('show'));
    showJourneyStatic();
    molecule?.setProgress(1);
    tick();
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const hooks = {
    s1(p, i) {
      document.querySelector('#art1 .ai-2')?.classList.toggle('show', i >= 1);
      if (films.fall) { show(films.fall, true); films.fall.draw(p / .97); }
    },
    s3: films.crews ? filmCrewHook(films) : bg ? crewHook(bg) : siteHook(),
    s4(p) {
      molecule?.setProgress(Math.min(1, Math.max(0, (p - .35) / .4)));
      // Beads first (the count matters), then the film: the 34 lift away and coil up.
      const m = films.molecule;
      // The film stops before Gemini's coil (it looks like two strands); the single-helix still takes over.
      if (m) {
        const coil = p >= .82;
        show(m, p >= .5 && !coil);
        if (p >= .5 && !coil) m.draw((p - .5) / .32 * .56);
        document.querySelector('#s4 .ai-helix')?.classList.toggle('on', coil);
      }
    },
    s6: films.journey ? filmDoseHook(films) : doseHook(),
    s8(p) { if (films.climb) { show(films.climb, true); films.climb.draw(p / .95); } },
  };

  document.querySelectorAll('.scene').forEach(sec => {
    if (sec.id === 's2') { setupDive(gsap, ScrollTrigger, bg, films.flyin); return; }
    const beats = [...sec.querySelectorAll('.beat')];
    if (!beats.length) return;
    const n = beats.length;
    let last = -1;
    const show = i => {
      if (i === last) return;
      last = i;
      beats.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); });
    };
    show(0);
    ScrollTrigger.create({
      trigger: sec, start: 'top top', end: `+=${n * 75}%`, pin: true, scrub: true,
      onUpdate: s => {
        const i = Math.min(n - 1, Math.floor(s.progress * n));
        show(i);
        hooks[sec.id]?.(s.progress, i);
      },
    });
  });

  // Leaving the title: the specimen grows and dissolves, like stepping into it.
  const spec = document.querySelector('#s0 .hero-mol .tilt'), word = document.querySelector('#s0 .hero-word');
  const st = { trigger: '#s0', start: 'top top', end: 'bottom top', scrub: true };
  if (spec) gsap.to(spec, { scale: 1.25, opacity: 0, yPercent: -30, ease: 'none', scrollTrigger: st });
  if (word) gsap.to('#s0 .hero-left', { opacity: 0, yPercent: -18, ease: 'none', scrollTrigger: { ...st } });
  // Chapter 7 stack: the first card sinks back as the second slides over it.
  const cards = document.querySelectorAll('.stack-card');
  if (cards.length > 1 && matchMedia('(min-width: 901px)').matches) gsap.fromTo(cards[0], { scale: 1, filter: 'brightness(1)' }, { scale: .93, filter: 'brightness(.6)', ease: 'none',
    scrollTrigger: { trigger: cards[1], start: 'top 80%', end: 'top 12%', scrub: true } });

  ScrollTrigger.refresh();
  tick();
}

/* The showpiece: Meera's wrist zooms away and the camera flies into her bone. */
function setupDive(gsap, ScrollTrigger, bg, flyin) {
  const sec = document.getElementById('s2');
  const beats = [...sec.querySelectorAll('.beat')];
  const art = sec.querySelector('.scene-art');
  const fallback = art.querySelector('.art-fallback');
  const zoomEl = () => art.querySelector('img.ai.ready') || fallback;
  // Wrist: about 46%/66% in the drawing; lower-left in the generated image.
  const origin = () => (zoomEl() === fallback ? '46% 66%' : '57% 59%');
  let layer = null;
  if (!bg && !flyin) { layer = diveLayer(); sec.prepend(layer); }
  beats[0].classList.add('on');

  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: '+=170%', pin: true, scrub: true,
    onUpdate: s => {
      const p = s.progress;
      beats[0].classList.toggle('on', p < .5); beats[0].classList.toggle('past', p >= .5);
      beats[1].classList.toggle('on', p >= .5);
      if (flyin) { show(flyin, true); flyin.draw(p / .9); flyin.el.style.opacity = p > .9 ? String(Math.max(0, 1 - (p - .9) / .1)) : ""; return; }
      const zoom = Math.min(1, p / .6);
      gsap.set(zoomEl(), { scale: 1 + zoom * zoom * 8, transformOrigin: origin(), opacity: 1 - Math.min(1, Math.max(0, (p - .08) / .22)) });
      if (bg && s.isActive) {
        const f = Math.min(1, Math.max(0, (p - .15) / .75));
        const e = f * f * (3 - 2 * f);
        const w = innerWidth / innerHeight > 1.15;
        document.getElementById('bg3d').style.opacity = Math.min(1, .22 + p * 1.6);
        bg.set({ x: (w ? 5 : 0) * (1 - e), y: (w ? 0 : -3) * (1 - e), z: (w ? 19 : 24) - e * ((w ? 19 : 24) - (w ? 12.5 : 15)), crew: e, spin: 1 - e * .7, buildHL: .5, demoHL: .5, thin: 0 });
      } else if (!bg) {
        const b = art.getBoundingClientRect(), sr = sec.getBoundingClientRect();
        const cx = b.left + .46 * b.width - sr.left, cy = b.top + .66 * b.height - sr.top;
        const r = Math.max(0, (p - .2) / .45) ** 1.4 * Math.hypot(sr.width, sr.height);
        layer.style.clipPath = `circle(${r.toFixed(0)}px at ${cx.toFixed(0)}px ${cy.toFixed(0)}px)`;
      }
      beats[0].classList.toggle('on', p < .5); beats[0].classList.toggle('past', p >= .5);
      beats[1].classList.toggle('on', p >= .5);
    },
  });
}

/* Inside the bone (3D): spotlight each crew, then thin the weak struts. */
function crewHook(bg) {
  return (p, i) => {
    bg.set({
      x: innerWidth / innerHeight > 1.15 ? -1.5 : 0, y: innerWidth / innerHeight > 1.15 ? 0 : 2, z: (innerWidth / innerHeight > 1.15 ? 12.5 : 15) - p * 1.5, crew: 1, spin: .3,
      buildHL: i === 1 ? 1 : i === 2 ? .15 : .5,
      demoHL: i === 2 ? 1 : i === 1 ? .15 : i >= 4 ? .9 : .5,
      thin: Math.max(0, (p - .78) / .22),
    });
  };
}

/* Inside the bone (2D fallback). */
function siteHook() {
  let state = '';
  return (p, i) => {
    const svg = document.querySelector('#art3 svg');
    if (!svg) return;
    const next = i === 1 ? 'hl-build' : i === 2 ? 'hl-demo' : '';
    if (next !== state) { svg.classList.remove('hl-build', 'hl-demo'); next && svg.classList.add(next); state = next; }
    const thin = Math.max(0, (p - .8) / .2);
    svg.querySelectorAll('.weak').forEach(l => { l.style.opacity = 1 - thin * .92; });
  };
}

function doseHook() {
  let path, dot, len, hand, arc, txt, builder, kitchen, journey, pen;
  return (p, i) => {
    if (!path) {
      path = document.getElementById('dose-path'); dot = document.getElementById('dose-dot');
      len = path.getTotalLength(); hand = document.getElementById('clock-hand'); arc = document.getElementById('clock-arc');
      txt = document.getElementById('clock-text'); builder = document.getElementById('dose-builder');
      kitchen = document.getElementById('kitchen'); journey = document.getElementById('journey');
      pen = document.querySelector('#art6 img.ai.ready');
    }
    const inJourney = i >= 3;
    window.gsap.to(kitchen, { opacity: inJourney || pen ? 0 : 1, duration: .5, overwrite: true });
    if (pen) window.gsap.to(pen, { opacity: inJourney ? 0 : 1, scale: inJourney ? .85 : 1, duration: .5, overwrite: true });
    window.gsap.to(journey, { opacity: inJourney ? 1 : 0, duration: .5, overwrite: true });
    const travel = Math.min(1, Math.max(0, (p - .6) / .2));
    const pt = path.getPointAtLength(travel * len);
    dot.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    setClock(hand, arc, txt, Math.min(3, Math.max(0, (p - .62) / .3 * 3)));
    dot.style.opacity = 1 - Math.min(1, Math.max(0, (p - .8) / .18));
    builder.style.opacity = travel >= 1 ? 1 : .35;
    builder.classList.toggle('nudged', travel >= 1);
  };
}

function setClock(hand, arc, txt, hours) {
  const a = (hours / 12) * Math.PI * 2;
  hand.setAttribute('x2', (Math.sin(a) * 46).toFixed(1));
  hand.setAttribute('y2', (-Math.cos(a) * 46).toFixed(1));
  const x = Math.sin(a) * 58, y = -Math.cos(a) * 58;
  arc.setAttribute('d', hours > 0 ? `M0 0 L0 -58 A58 58 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Z` : '');
  txt.textContent = hours >= 3 ? 'Gone in a few hours' : `${hours.toFixed(1)} hours`;
}

function showJourneyStatic() {
  // Reduced motion: the pen (image or drawing) tells "how it's taken".
  const k = document.getElementById('kitchen'), j = document.getElementById('journey');
  const pen = document.querySelector('#art6 img.ai.ready');
  if (j) j.setAttribute('opacity', 0);
  if (k) k.setAttribute('opacity', pen ? 0 : 1);
}

const show = (f, v) => f?.el.classList.toggle('on', v);

/* Inside the bone (Gemini film): the crews loop with a spotlight, then the thinning film is scrubbed. */
function filmCrewHook(films) {
  const { crews, thinning } = films;
  return (p, i) => {
    const thin = i >= 4 && thinning;
    show(crews, !thin); show(thinning, !!thin);
    crews.spot.target = i === 1 ? 'build' : i === 2 ? 'demo' : null;
    if (thin) thinning.draw((p - .8) / .2);
  };
}

/* How it's taken (Gemini films): pen, then the journey to bone, then the docking that fades. */
function filmDoseHook(films) {
  const { journey, docking } = films;
  let init = false, pen;
  return (p, i) => {
    if (!init) {
      init = true;
      pen = document.querySelector('#art6 img.ai.ready');
      const k = document.getElementById('kitchen'), j = document.getElementById('journey');
      if (j) j.style.opacity = 0;
      if (k && pen) k.style.opacity = 0;
    }
    show(journey, i === 3); show(docking, i >= 4 && !!docking);
    if (i === 3) journey.draw((p - .6) / .2 * .85);
    if (i >= 4 && docking) docking.draw((p - .8) / .17);
    if (pen) window.gsap.to(pen, { opacity: i >= 3 ? 0 : 1, scale: i >= 3 ? .9 : 1, duration: .5, overwrite: true });
  };
}
