// The timing dial: pick a timing, play 7 days, watch the bone respond.
import { simulate } from './model.js';

const TEXT = {
  constant: 'When the messenger stays high all day, the demolition crew speeds up and the builders fall behind. Bone is lost.',
  pulse: 'A short burst each day gives the builders the bigger push, and the messenger is gone before demolition catches up. Bone is gained.',
};
const COLOR = { constant: '#d6336c', pulse: '#f2b705' };

export function initDial({ lattice, motion }) {
  const $ = id => document.getElementById(id);
  const btnC = $('mode-constant'), btnP = $('mode-pulse'), play = $('dial-play'), day = $('dial-day'), out = $('dial-day-out');
  const chart = $('dial-chart'), needle = document.querySelector('.m-needle'), result = $('dial-result');
  const data = { constant: simulate('constant', 7), pulse: simulate('pulse', 7) };
  let mode = 'pulse', raf = 0;

  const W = 420, H = 170, L = 8, R = 412, T = 14, B = 140;
  const x = h => L + (h / 168) * (R - L), y = v => B - v * (B - T);

  const drawChart = () => {
    const d = data[mode];
    const line = d.map((s, i) => `${i ? 'L' : 'M'}${x(s.hour).toFixed(1)} ${y(s.level).toFixed(1)}`).join(' ');
    let ticks = '';
    for (let k = 0; k <= 7; k++) ticks += `<line x1="${x(k * 24)}" y1="${B}" x2="${x(k * 24)}" y2="${B + 5}" stroke="#5c6a8a"/>${k < 7 ? `<text x="${x(k * 24 + 12)}" y="${B + 22}" text-anchor="middle" class="chart-day">Day ${k + 1}</text>` : ''}`;
    chart.innerHTML = `<title id="chart-title">Messenger level over 7 days: ${mode === 'pulse' ? 'a short spike every day' : 'high all the time'}</title>
      <text x="${L}" y="10" class="chart-day">Messenger level</text>
      <line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="#3a4670" stroke-width="2"/>${ticks}
      <clipPath id="reveal"><rect id="reveal-rect" x="0" y="0" width="${W}" height="${H}"/></clipPath>
      <path d="${line} L${x(168)} ${B} L${L} ${B}Z" fill="${COLOR[mode]}" opacity=".18" clip-path="url(#reveal)"/>
      <path d="${line}" fill="none" stroke="${COLOR[mode]}" stroke-width="3" stroke-linejoin="round" clip-path="url(#reveal)"/>
      <line id="cursor" y1="${T - 6}" y2="${B}" stroke="#eef2f5" stroke-width="1.5" stroke-dasharray="3 4"/>`;
  };

  const setHour = h => {
    h = Math.round(h);
    day.value = h;
    out.textContent = `Day ${Math.min(7, Math.floor(h / 24) + 1)}`;
    const s = data[mode][h];
    chart.querySelector('#reveal-rect').setAttribute('width', x(h));
    const c = chart.querySelector('#cursor'); c.setAttribute('x1', x(h)); c.setAttribute('x2', x(h));
    const pct = Math.max(0, Math.min(100, 50 + (s.bone - 1) * 330));
    needle.style.left = `${pct}%`;
    lattice?.setBone(s.bone);
    result.textContent = h < 30 ? 'Watch what happens over the week…' : TEXT[mode];
  };

  const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = 'Play 7 days'; };
  const run = () => {
    stop();
    play.textContent = 'Pause';
    const start = performance.now(), from = +day.value >= 168 ? 0 : +day.value, dur = 6000 * (1 - from / 168);
    const step = now => {
      const k = Math.min(1, (now - start) / dur);
      setHour(from + (168 - from) * k);
      raf = k < 1 ? requestAnimationFrame(step) : (stop(), 0);
    };
    raf = requestAnimationFrame(step);
  };

  const setMode = m => {
    mode = m;
    btnC.setAttribute('aria-pressed', m === 'constant');
    btnP.setAttribute('aria-pressed', m === 'pulse');
    drawChart();
    if (motion) { setHour(0); run(); } else setHour(168);
  };

  btnC.addEventListener('click', () => setMode('constant'));
  btnP.addEventListener('click', () => setMode('pulse'));
  play.addEventListener('click', () => (raf ? stop() : run()));
  day.addEventListener('input', () => { stop(); setHour(+day.value); });

  drawChart();
  setHour(168); // a reader who scrolls past still sees the end result
  if (motion) {
    let played = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !played) { played = true; setHour(0); run(); }
    }, { threshold: .5 }).observe(document.querySelector('.dial-stage'));
  }
}
