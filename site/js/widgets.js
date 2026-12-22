// Hands-on pieces: the "drag the years" bone slider (chapter 1) and the two
// insight toys (chapter 7). Pointer, touch and keyboard all work; no WebGL needed.
import { film } from './seq.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// 1. Drag the years: scrubs the bone-thinning film from age 30 to Meera's 67.
export function initAgeSlider(root) {
  if (!root) return;
  const canvas = root.querySelector('canvas'), range = root.querySelector('input'),
    age = root.querySelector('[data-age]'), say = root.querySelector('[data-say]');
  const f = film(canvas, 'thinning', { fit: 'cover', focus: [.5, .5] });
  if (!f) { root.classList.add('no-film'); return; }
  f.start();
  const lines = [
    [0, 'Thick, dense mesh. Plenty of strength.'],
    [.35, 'Holes start to widen.'],
    [.7, 'Struts thin and snap.'],
    [.93, "Meera's bone today: thin and easy to break."],
  ];
  const set = v => {
    const p = clamp(v / 100);
    f.draw(p);
    age.textContent = Math.round(30 + p * 37);
    say.textContent = lines.filter(l => p >= l[0]).pop()[1];
    range.style.setProperty('--p', `${p * 100}%`);
    range.setAttribute('aria-valuetext', `Age ${age.textContent}. ${say.textContent}`);
  };
  range.addEventListener('input', () => { root.classList.add('touched'); set(+range.value); });
  set(+range.value);
  // Redraw once frames arrive.
  const t = setInterval(() => { if (f.ready) { set(+range.value); clearInterval(t); } }, 250);
}

// 2a. Builds, not just protects: pick a treatment, watch the two crews and the bone line.
export function initBalance(root) {
  if (!root) return;
  const modes = {
    none: { b: .42, d: .78, line: 'M0 30 C 70 32, 130 44, 200 56', say: 'Demolition outpaces the builders. Bone keeps thinning.', tone: 'demo' },
    slow: { b: .42, d: .44, line: 'M0 30 C 70 31, 130 34, 200 36', say: 'Demolition is slowed. Bone loss slows down and holds steadier.', tone: 'mute' },
    teri: { b: .86, d: .5, line: 'M0 30 C 70 28, 130 16, 200 4', say: 'The builders are boosted. New bone is added.', tone: 'build' },
  };
  const tabs = [...root.querySelectorAll('[role=tab]')], pill = root.querySelector('.seg-pill'),
    bars = { b: root.querySelector('.lane-build i'), d: root.querySelector('.lane-demo i') },
    path = root.querySelector('.bal-line'), say = root.querySelector('[data-say]');
  const SP = { build: [285, 258, 150], demo: [629, 244, 125] }, spot = { t: SP.build, x: 285, y: 258, r: 150, a: 1 };
  const cv = root.querySelector('.stack-media canvas');
  const crews = cv && film(cv, 'crews', { fit: 'cover', focus: () => [spot.x / 800, .5], overlay: (g, { x, y, s, W, H }) => {
    spot.x += (spot.t[0] - spot.x) * .08; spot.y += (spot.t[1] - spot.y) * .08; spot.r += (spot.t[2] - spot.r) * .08;
    const k = s * (window.__seqW || 800) / 800, cx = x + spot.x * k, cy = y + spot.y * k, r = spot.r * k;
    const gr = g.createRadialGradient(cx, cy, r * .5, cx, cy, r * 1.7);
    gr.addColorStop(0, 'rgba(5,7,11,0)'); gr.addColorStop(1, `rgba(5,7,11,${spot.a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  } });
  if (crews) { root.classList.add('has-film'); new IntersectionObserver(es => es[0].isIntersecting ? crews.play(10) : crews.stop(), { threshold: .15 }).observe(cv); }
  const pick = (tab, focus) => {
    const m = modes[tab.dataset.mode];
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    pill.style.width = `${tab.offsetWidth}px`; pill.style.transform = `translateX(${tab.offsetLeft - 4}px)`;
    bars.b.style.width = `${m.b * 100}%`; bars.d.style.width = `${m.d * 100}%`;
    path.setAttribute('d', m.line); root.dataset.tone = m.tone; say.textContent = m.say;
    spot.t = tab.dataset.mode === 'teri' ? SP.build : SP.demo; spot.a = tab.dataset.mode === 'slow' ? .45 : .8;
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); }
    });
  });
  const init = () => pick(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  init(); addEventListener('resize', init);
  document.fonts?.ready.then(init);
}

// 2b. Timing toy: hold the button (always on) or tap it (short bursts) and watch the bone react.
export function initTiming(root) {
  if (!root) return;
  const btn = root.querySelector('button'), cv = root.querySelector('canvas'), g = cv.getContext('2d'),
    say = root.querySelector('[data-say]');
  const N = 180, hist = new Array(N).fill(0);
  let level = 0, holding = false, verdict = 'idle', pressedAt = 0, taps = 0;
  const down = e => { e.preventDefault(); holding = true; pressedAt = performance.now(); btn.classList.add('down'); };
  const up = () => {
    if (!holding) return; holding = false; btn.classList.remove('down');
    if (performance.now() - pressedAt < 350) taps++; else taps = 0;
  };
  btn.addEventListener('pointerdown', down);
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });
  const text = {
    idle: 'Tap it a few times. Then press and hold.',
    burst: 'Short bursts: the builders get a push, then it fades. Bone gets stronger.',
    always: 'Always on: the demolition crew speeds up. Bone gets weaker.',
  };
  let shown = '';
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; };
  new ResizeObserver(size).observe(cv);
  let last = 0;
  const tick = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    level += holding ? (1 - level) * dt * 9 : -level * dt * 2.6;
    hist.push(level); hist.shift(); root.style.setProperty('--lvl', level.toFixed(3));
    const high = hist.filter(v => v > .6).length / N;
    if (high > .55) verdict = 'always';
    else if (taps >= 2 && high < .3) verdict = 'burst';
    else if (holding && high > .3) verdict = verdict === 'burst' ? 'burst' : verdict;
    if (verdict !== shown) { shown = verdict; say.textContent = text[verdict]; root.dataset.verdict = verdict; }
    // trace
    const W = cv.width, H = cv.height, pad = H * .12;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(233,238,245,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, H - pad); g.lineTo(W, H - pad); g.stroke();
    const grad = g.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, 'rgba(255,200,61,.35)'); grad.addColorStop(1, 'rgba(255,200,61,0)');
    g.beginPath(); g.moveTo(0, H - pad);
    hist.forEach((v, i) => g.lineTo(i / (N - 1) * W, H - pad - v * (H - pad * 2)));
    g.lineTo(W, H - pad); g.closePath(); g.fillStyle = grad; g.fill();
    g.beginPath(); hist.forEach((v, i) => { const x = i / (N - 1) * W, y = H - pad - v * (H - pad * 2); i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.strokeStyle = '#ffc83d'; g.lineWidth = Math.max(2, W / 260); g.lineJoin = 'round'; g.stroke();
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(es => { if (es[0].isIntersecting && !last) requestAnimationFrame(tick); }).observe(root);
  root.querySelector('[data-reset]')?.addEventListener('click', () => { hist.fill(0); level = 0; taps = 0; verdict = 'idle'; });
}

// Make the medicine's name glow wherever it appears in the running text.
export function glowName(root = document.body) {
  const re = /\bteriparatide\b/gi, skip = /^(SCRIPT|STYLE|TITLE|svg|text|BUTTON)$/;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => {
      const p = n.parentElement;
      if (!p || skip.test(p.tagName) || p.closest('.hero-word, .brand, .sr-only, .tp, button, [aria-hidden=true]')) return NodeFilter.FILTER_REJECT;
      return /teriparatide/i.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const frag = document.createDocumentFragment(); let last = 0;
    n.nodeValue.replace(re, (m, i) => {
      frag.append(n.nodeValue.slice(last, i));
      const s = document.createElement('span'); s.className = 'tp'; s.textContent = m; frag.append(s);
      last = i + m.length;
    });
    frag.append(n.nodeValue.slice(last)); n.replaceWith(frag);
  }
}

// Hero: the molecule drifts a little toward the pointer.
export function heroParallax(el) {
  if (!el || matchMedia('(pointer: coarse)').matches) return;
  addEventListener('pointermove', e => {
    if (scrollY > innerHeight) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    el.style.setProperty('--mx', `${(x * 28).toFixed(1)}px`); el.style.setProperty('--my', `${(y * 20).toFixed(1)}px`);
  }, { passive: true });
}

// Dial: real bone footage instead of a 3D lattice. Bone 1 = today; lower = thinning; higher = denser.
export function boneFilm(canvas) {
  const f = film(canvas, 'thinning', { fit: 'cover', focus: [.5, .5] });
  if (!f) return null;
  f.start();
  const art = canvas.closest('.dial-art'); art.classList.add('has-film');
  let target = 1, cur = 1, raf = 0;
  const frame = b => b >= 1 ? .4 - Math.min(1, (b - 1) / .15) * .4 : .4 + Math.min(1, (1 - b) / .15) * .6;
  const step = () => {
    cur += (target - cur) * .12;
    f.draw(frame(cur));
    art.dataset.trend = cur > 1.02 ? 'gain' : cur < .98 ? 'loss' : '';
    raf = Math.abs(target - cur) > .0005 ? requestAnimationFrame(step) : 0;
  };
  const t = setInterval(() => { if (f.ready) { f.draw(frame(cur)); clearInterval(t); } }, 250);
  return { setBone(b) { target = b; if (!raf) raf = requestAnimationFrame(step); } };
}
