// Scroll-scrubbed film: a Gemini clip pre-cut into WebP frames, drawn on a canvas.
// Frames load lazily (when the scene is near); adjacent frames are blended so scrubbing stays smooth.
const BASE = 'img/seq/';
let manifest = null;
export async function loadManifest() {
  if (manifest) return manifest;
  try { manifest = await (await fetch(BASE + 'manifest.json')).json(); } catch { manifest = {}; }
  window.__seqW = manifest.w || 800;
  return manifest;
}

export function film(canvas, name, { fit: fitOpt = 'cover', focus: focusOpt = [.5, .5], overlay = null } = {}) {
  const n = manifest?.[name];
  if (!canvas || !n) return null;
  const g = canvas.getContext('2d');
  const frames = new Array(n);
  let loaded = 0, started = false, want = 0, alive = true;
  const host = canvas.closest('.scene') || canvas;

  const start = () => {
    if (started) return; started = true;
    // Load an even spread first (every 6th frame), then fill in, so early scrubbing already works.
    const order = [...Array(n).keys()].sort((a, b) => (a % 6 === 0 ? 0 : 1) - (b % 6 === 0 ? 0 : 1) || a - b);
    let k = 0;
    const next = () => {
      if (k >= order.length) return;
      const i = order[k++], img = new Image();
      img.decoding = 'async';
      img.onload = () => { frames[i] = img; loaded++; if (Math.abs(i - want * (n - 1)) < 7) draw(want); next(); };
      img.onerror = next;
      img.src = `${BASE}${name}/${String(i).padStart(3, '0')}.webp`;
    };
    for (let c = 0; c < 4; c++) next();
  };
  new IntersectionObserver(es => es.some(e => e.isIntersecting) && start(), { rootMargin: '150% 0px' }).observe(host);

  const size = () => {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; return true; }
    return false;
  };
  new ResizeObserver(() => { size(); draw(want); }).observe(canvas);

  const nearest = i => {
    for (let o = 0; o < n; o++) { if (frames[i - o]) return i - o; if (frames[i + o]) return i + o; }
    return -1;
  };
  // Map a 16:9 frame into the canvas: cover (fill), keeping the focus point in view.
  const rect = () => {
    const W = canvas.width, H = canvas.height, iw = manifest.w || 800, ih = manifest.h || 450;
    const fit = typeof fitOpt === 'function' ? fitOpt() : fitOpt;
    const focus = typeof focusOpt === 'function' ? focusOpt() : focusOpt;
    const s = fit === 'cover' ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih);
    const dw = iw * s, dh = ih * s;
    const x = Math.min(0, Math.max(W - dw, W / 2 - focus[0] * dw));
    const y = Math.min(0, Math.max(H - dh, H / 2 - focus[1] * dh));
    return fit === 'cover' ? { x, y, s } : { x: (W - dw) / 2, y: (H - dh) / 2, s, contain: true };
  };

  function draw(p) {
    want = Math.min(1, Math.max(0, p));
    if (!alive) return;
    const f = want * (n - 1), a = nearest(Math.floor(f));
    if (a < 0) return;
    const b = nearest(Math.min(n - 1, a + 1)), t = f - a;
    const { x, y, s, contain } = rect(), iw = manifest.w || 800, ih = manifest.h || 450;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(frames[a], x, y, iw * s, ih * s);
    if (b > a && t > .02) { g.globalAlpha = t; g.drawImage(frames[b], x, y, iw * s, ih * s); g.globalAlpha = 1; }
    if (contain) {
      // Feather the frame into the black page (elliptical vignette on the drawn frame).
      g.save(); g.globalCompositeOperation = 'destination-in';
      g.translate(x + iw / 2 * s, y + ih / 2 * s); g.scale(iw / 2 * s, ih / 2 * s);
      const v = g.createRadialGradient(0, 0, .55, 0, 0, 1);
      v.addColorStop(0, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = v; g.fillRect(-1, -1, 2, 2); g.restore();
    }
    overlay?.(g, { x, y, s, W: canvas.width, H: canvas.height });
    canvas.classList.add('live');
  }

  // Loop mode: play on a clock (for the crews scene), still blended.
  let raf = 0, t0 = 0, dur = 6;
  const loop = ts => { if (!t0) t0 = ts; draw(((ts - t0) / 1000 / dur) % 1); raf = requestAnimationFrame(loop); };

  return {
    draw,
    play(seconds = 6) { if (raf) return; dur = seconds; t0 = 0; raf = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    redraw() { draw(want); },
    get ready() { return loaded > 0; },
    start,
  };
}
