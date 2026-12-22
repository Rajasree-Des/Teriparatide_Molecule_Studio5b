// Hand-built SVG illustrations. One palette, one visual language:
// teal = builders, magenta = demolition, gold = the messenger.

const C = {
  build: '#2ee6c2', buildSoft: '#2ee6c2', demo: '#ff3d7f', demoSoft: '#ff7aa6',
  gold: '#ffc83d', bone: '#e9e1d2', boneDim: '#8a96b0', ink: '#0c111c', ink2: '#131a2a',
  skin: '#b97a5c', hair: '#d9dde4', cardigan: '#6f86b8', cloth: '#2c3a63', step: '#1a2234', stepEdge: '#3a4870',
};
const NS = 'http://www.w3.org/2000/svg';

export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** A bone-mesh cross-section: struts between jittered grid points inside a circle. */
export function meshData({ cx, cy, r, gap = 34, seed = 7 }) {
  const rand = rng(seed), pts = [], idx = new Map();
  for (let y = cy - r; y <= cy + r; y += gap) {
    for (let x = cx - r; x <= cx + r; x += gap) {
      const jx = x + (rand() - .5) * gap * .7, jy = y + (rand() - .5) * gap * .7;
      if ((jx - cx) ** 2 + (jy - cy) ** 2 < (r - 6) ** 2) {
        idx.set(`${Math.round((x - cx) / gap)},${Math.round((y - cy) / gap)}`, pts.length);
        pts.push([jx, jy]);
      }
    }
  }
  const edges = [];
  for (const [key, i] of idx) {
    const [gx, gy] = key.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [0, 1], [(gx + gy) % 2 ? 1 : -1, 1]]) {
      const j = idx.get(`${gx + dx},${gy + dy}`);
      const w = rand();
      if (j !== undefined && (dy === 0 || dx === 0 || w > .55)) edges.push({ a: pts[i], b: pts[j], w });
    }
  }
  return { pts, edges };
}

export function meshSVG(opts, { color = C.bone, width = 5, weakBelow = 0.45, cls = 'strut' } = {}) {
  const { pts, edges } = meshData(opts);
  const lines = edges.map(e => `<line class="${cls}${e.w < weakBelow ? ' weak' : ''}" x1="${e.a[0].toFixed(1)}" y1="${e.a[1].toFixed(1)}" x2="${e.b[0].toFixed(1)}" y2="${e.b[1].toFixed(1)}" stroke="${color}" stroke-width="${(width * (.6 + e.w * .8)).toFixed(2)}" stroke-linecap="round"/>`).join('');
  const nodes = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(width * .75).toFixed(1)}" fill="${color}"/>`).join('');
  return lines + nodes;
}

/** A porous version: most weak struts removed, the rest thinner. */
function porousSVG(opts, color) {
  const { edges } = meshData(opts);
  return edges.filter(e => e.w > .55).map(e => `<line x1="${e.a[0].toFixed(1)}" y1="${e.a[1].toFixed(1)}" x2="${e.b[0].toFixed(1)}" y2="${e.b[1].toFixed(1)}" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`).join('');
}

/** Meera: a simple, faceless figure. Origin at her feet. */
export function meera(pose = 'stand') {
  const head = (x, y) => `
    <circle cx="${x + 9}" cy="${y - 17}" r="10" fill="${C.hair}"/>
    <circle cx="${x}" cy="${y}" r="19" fill="${C.skin}"/>
    <path d="M${x - 19} ${y - 2} Q${x - 18} ${y - 22} ${x} ${y - 21} Q${x + 19} ${y - 21} ${x + 19} ${y - 3} Q${x + 8} ${y - 14} ${x - 19} ${y - 2}Z" fill="${C.hair}"/>
    <path d="M${x - 15} ${y + 9} q-4 10 2 14" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`;
  if (pose === 'fallen') {
    return `<g class="meera">
      <path d="M-70 -6 L40 -6 L46 0 L-70 0Z" fill="${C.cloth}"/>
      <path d="M-62 -10 l-30 4 l0 6 l32 0Z" fill="${C.ink}"/>
      <path d="M-14 -4 L-28 -82 Q0 -98 26 -84 L30 -4Z" fill="${C.cardigan}"/>
      ${head(2, -108)}
      <path d="M-22 -74 Q-46 -46 -26 -26" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M22 -76 Q48 -52 34 -34" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <circle cx="-22" cy="-24" r="7" fill="${C.skin}"/>
      <circle cx="30" cy="-30" r="7" fill="${C.skin}"/>
      <g class="wrist" transform="translate(-24 -24)">
        <circle r="22" fill="${C.demo}" opacity=".18"><animate attributeName="r" values="16;28;16" dur="1.6s" repeatCount="indefinite"/></circle>
        <path d="M-5 -10 l6 6 l-5 4 l7 8" stroke="${C.demo}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;
  }
  const lean = pose === 'climb' ? 6 : 0;
  const legs = pose === 'climb'
    ? `<path d="M-10 -66 L-16 0" stroke="${C.cloth}" stroke-width="15" stroke-linecap="round"/><path d="M10 -66 L26 -50 L28 -48" stroke="${C.cloth}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
       <path d="M-26 2 h18" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path d="M22 -46 h18" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M-9 -66 L-11 0" stroke="${C.cloth}" stroke-width="15" stroke-linecap="round"/><path d="M9 -66 L11 0" stroke="${C.cloth}" stroke-width="15" stroke-linecap="round"/>
       <path d="M-22 2 h16" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path d="M6 2 h16" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  const arms = pose === 'pen'
    ? `<path d="M-24 -126 Q-36 -96 -26 -72" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/>
       <path d="M24 -126 Q40 -100 14 -84" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/>
       <g class="pen" transform="translate(6 -84) rotate(-35)"><rect x="-6" y="-46" width="12" height="46" rx="5" fill="${C.bone}" stroke="${C.ink}" stroke-width="2"/><rect x="-6" y="-56" width="12" height="12" rx="3" fill="${C.gold}"/><rect x="-1.5" y="0" width="3" height="8" fill="${C.ink}"/></g>
       <circle cx="10" cy="-84" r="7" fill="${C.skin}"/>`
    : pose === 'climb'
      ? `<path d="M-24 -126 Q-40 -100 -34 -78" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M24 -126 Q46 -116 56 -98" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="58" cy="-95" r="7" fill="${C.skin}"/>`
      : `<path d="M-24 -126 Q-36 -96 -30 -72" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M24 -126 Q36 -96 30 -72" stroke="${C.cardigan}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  return `<g class="meera" transform="rotate(${lean})">${legs}
    <path d="M-26 -132 Q0 -142 26 -132 L32 -60 Q0 -54 -32 -60Z" fill="${C.cardigan}"/>
    ${arms}${head(0, -160)}</g>`;
}

function stairs(x, y, n = 5, w = 70, h = 46, dir = -1) {
  // Steps rising towards `dir` (−1 = up to the left) from the floor point (x, y).
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) { d += ` v${-h} h${dir * w}`; }
  d += ` V${y} Z`;
  let edges = '';
  for (let i = 0; i < n; i++) edges += `<path d="M${x + dir * w * i} ${y - h * (i + 1)} h${dir * w}" stroke="${C.stepEdge}" stroke-width="4" stroke-linecap="round"/>`;
  return `<path d="${d}" fill="${C.step}"/>${edges}`;
}

const svg = (inner, vb = '0 0 600 600', label = '') =>
  `<svg viewBox="${vb}" xmlns="${NS}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;

/* ---------- Scene art ---------- */

export function drawTitle(el) {
  el.innerHTML = svg(`
    <g opacity=".9">
      <circle cx="380" cy="230" r="200" fill="${C.ink}"/>
      <g class="title-mesh">${meshSVG({ cx: 380, cy: 230, r: 200, gap: 30, seed: 3 }, { color: C.bone, width: 3.2 })}</g>
    </g>
    ${stairs(560, 560, 5, 72, 48)}
    <g transform="translate(250 320)">${meera('stand')}</g>
    <line x1="0" y1="560" x2="600" y2="560" stroke="${C.stepEdge}" stroke-width="4"/>`,
    '0 0 600 600', 'Meera standing at the top of a staircase, in front of a magnified circle of bone mesh');
}

export function drawFall(el) {
  el.innerHTML = svg(`
    ${stairs(600, 360, 4, 60, 40)}
    <line x1="20" y1="360" x2="600" y2="360" stroke="${C.stepEdge}" stroke-width="4"/>
    <g transform="translate(230 360)">${meera('fallen')}</g>
`, '0 0 600 400', 'Meera sitting at the bottom of the stairs holding her broken wrist.');
}

export function drawDive(el) {
  el.innerHTML = svg(`
    <line x1="0" y1="440" x2="600" y2="440" stroke="${C.stepEdge}" stroke-width="4"/>
    <g id="dive-figure" transform="translate(320 440) scale(1.8)">${meera('fallen')}</g>`,
    '0 0 600 600', 'Zooming in on Meera\'s wrist');
}

/** Full-bleed dark layer revealed by an expanding circle during the dive. */
export function diveLayer() {
  const div = document.createElement('div');
  div.className = 'dive-layer';
  div.setAttribute('aria-hidden', 'true');
  div.innerHTML = `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${meshSVG({ cx: 500, cy: 500, r: 760, gap: 46, seed: 5 }, { color: C.bone, width: 4 })}</svg>`;
  return div;
}

export function drawSite(el) {
  const m = meshData({ cx: 300, cy: 300, r: 270, gap: 50, seed: 21 });
  const rand = rng(4);
  const crew = [];
  for (let i = 0; i < 16; i++) {
    const e = m.edges[Math.floor(rand() * m.edges.length)];
    const t = .3 + rand() * .4;
    const x = e.a[0] + (e.b[0] - e.a[0]) * t, y = e.a[1] + (e.b[1] - e.a[1]) * t;
    const builder = i % 2 === 0;
    crew.push(`<g class="crew ${builder ? 'crew-build' : 'crew-demo'}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="--d:${(rand() * 2).toFixed(2)}s">
      <circle r="17" fill="${builder ? C.build : C.demo}" stroke="${C.ink}" stroke-width="3.5"/>
      <path d="${builder ? 'M-8 0h16M0 -8v16' : 'M-8 0h16'}" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`);
  }
  el.innerHTML = svg(`
    <g id="site-mesh">${meshSVG({ cx: 300, cy: 300, r: 270, gap: 50, seed: 21 }, { color: C.bone, width: 5, weakBelow: .5 })}</g>
    <g id="site-crew">${crew.join('')}</g>`,
    '0 0 600 600', 'A magnified bone mesh. Teal builders with plus signs and magenta demolition workers with minus signs work across it.');
}

export function drawMoleculeFallback(el) {
  let beads = '';
  for (let i = 0; i < 84; i++) {
    const row = Math.floor(i / 12), col = i % 12;
    const x = 60 + (row % 2 ? 11 - col : col) * 44, y = 90 + row * 64 + Math.sin(col * .9) * 8;
    beads += `<circle cx="${x}" cy="${y}" r="16" fill="${i < 34 ? C.gold : '#3a4670'}" stroke="${C.ink}" stroke-width="3"/>`;
  }
  el.innerHTML = svg(beads + `<text x="300" y="560" text-anchor="middle" class="svg-label" fill="${C.gold}">First 34 beads = teriparatide</text>`);
}

export function drawLatticeFallback(el) {
  el.innerHTML = svg(`<g id="lat2d">${meshSVG({ cx: 300, cy: 290, r: 230, gap: 42, seed: 9 }, { color: C.bone, width: 7, weakBelow: .5 })}</g>`);
  const lines = el.querySelectorAll('line');
  const base = [...lines].map(l => +l.getAttribute('stroke-width'));
  return {
    setBone(b) {
      lines.forEach((l, i) => {
        const weak = l.classList.contains('weak');
        const k = Math.max(.15, 1 + (b - 1) * (weak ? 6 : 3));
        l.setAttribute('stroke-width', (base[i] * k).toFixed(2));
        l.setAttribute('opacity', weak && b < .95 ? Math.max(0, 1 - (0.95 - b) * 10).toFixed(2) : 1);
        l.setAttribute('stroke', b > 1.02 ? (weak ? C.buildSoft : C.bone) : C.bone);
      });
    },
  };
}

export function drawDose(el) {
  el.innerHTML = svg(`
    <g id="kitchen">
      <rect x="40" y="470" width="520" height="16" rx="8" fill="${C.stepEdge}"/>
      <rect x="380" y="380" width="150" height="90" rx="10" fill="${C.step}"/>
      <circle cx="455" cy="355" r="22" fill="none" stroke="${C.stepEdge}" stroke-width="6"/>
      <path d="M455 343 v12 l8 6" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" fill="none"/>
      <g transform="translate(250 470)">${meera('pen')}</g>
    </g>
    <g id="journey" opacity="0">
      <rect x="20" y="40" width="560" height="44" rx="8" fill="#3b2630" stroke="#5a3a48"/>
      <rect x="20" y="84" width="560" height="70" rx="8" fill="#22171f" stroke="#3b2630"/>
      <text x="36" y="68" class="svg-label">Skin</text>
      <rect x="20" y="230" width="560" height="64" rx="32" fill="rgba(255,61,127,.06)" stroke="#5a3a48" stroke-width="3"/>
      <text x="36" y="222" class="svg-label">Blood</text>
      <circle cx="470" cy="470" r="96" fill="${C.ink}"/>
      ${meshSVG({ cx: 470, cy: 470, r: 96, gap: 24, seed: 2 }, { color: C.bone, width: 3 })}
      <g id="dose-builder" transform="translate(470 470)" opacity=".35"><circle r="20" fill="${C.build}" stroke="${C.ink}" stroke-width="3"/><path d="M-8 0h16M0 -8v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
      <text x="470" y="596" text-anchor="middle" class="svg-label">Bone</text>
      <path id="dose-path" d="M120 30 C120 120 140 200 160 262 S320 262 420 262 S470 330 470 452" fill="none" stroke="${C.gold}" stroke-width="3" stroke-dasharray="6 9"/>
      <g id="dose-dot"><circle r="13" fill="${C.gold}" stroke="${C.ink}" stroke-width="3"/></g>
      <g id="dose-clock" transform="translate(130 480)">
        <circle r="62" fill="#131a2a" stroke="#3a4870" stroke-width="3"/>
        <path id="clock-arc" d="" fill="${C.gold}" opacity=".55"/>
        <line id="clock-hand" x1="0" y1="0" x2="0" y2="-46" stroke="#e9eef5" stroke-width="4" stroke-linecap="round"/>
        <circle r="5" fill="#e9eef5"/>
        <text id="clock-text" y="94" text-anchor="middle" class="svg-label">0 hours</text>
      </g>
    </g>`, '0 0 600 610', 'Meera at her kitchen table with an injection pen; then the dose travels from the skin, through the blood, to the bone, and fades within a few hours.');
}

export function drawInsightA(el) {
  const icon = (x, y, build, extra) => `<g transform="translate(${x} ${y})"><circle r="26" fill="${build ? C.build : C.demo}" stroke="${C.ink}" stroke-width="3"/><path d="${build ? 'M-10 0h20M0 -10v20' : 'M-10 0h20'}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${extra}</g>`;
  el.innerHTML = svg(`
    <text x="160" y="40" text-anchor="middle" class="svg-label" fill="${C.bone}">Most bone medicines</text>
    <text x="480" y="40" text-anchor="middle" class="svg-label" fill="${C.bone}">Teriparatide</text>
    <line x1="320" y1="30" x2="320" y2="330" stroke="#3a4670" stroke-width="2"/>
    ${icon(160, 170, false, `<g transform="translate(40 -40)"><rect x="-14" y="-16" width="9" height="32" rx="3" fill="${C.bone}"/><rect x="5" y="-16" width="9" height="32" rx="3" fill="${C.bone}"/></g>`)}
    <text x="160" y="270" text-anchor="middle" class="svg-label" fill="${C.demoSoft}">Slow the demolition</text>
    ${icon(480, 170, true, `<path d="M44 20 v-60 m-14 14 l14 -14 l14 14" stroke="${C.gold}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)}
    <text x="480" y="270" text-anchor="middle" class="svg-label" fill="${C.buildSoft}">Boost the builders</text>`, '0 0 640 340');
}

export function drawInsightB(el) {
  const spikes = Array.from({ length: 5 }, (_, i) => { const x = 360 + i * 52; return `L${x} 210 L${x + 8} 90 Q${x + 18} 200 ${x + 52} 210`; }).join(' ');
  el.innerHTML = svg(`
    <text x="160" y="40" text-anchor="middle" class="svg-label" fill="${C.bone}">All the time</text>
    <text x="480" y="40" text-anchor="middle" class="svg-label" fill="${C.bone}">A burst once a day</text>
    <line x1="40" y1="210" x2="280" y2="210" stroke="#3a4670" stroke-width="2"/>
    <line x1="360" y1="210" x2="620" y2="210" stroke="#3a4670" stroke-width="2"/>
    <path d="M40 110 H280" stroke="${C.demo}" stroke-width="6" stroke-linecap="round"/>
    <path d="M360 210 ${spikes}" stroke="${C.gold}" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <text x="160" y="270" text-anchor="middle" class="svg-label" fill="${C.demoSoft}">Weakens bone</text>
    <text x="480" y="270" text-anchor="middle" class="svg-label" fill="${C.buildSoft}">Strengthens bone</text>`, '0 0 640 340');
}

export function drawClimb(el) {
  el.innerHTML = svg(`
    <circle cx="300" cy="250" r="220" fill="${C.ink}"/>
    <g id="climb-mesh">${meshSVG({ cx: 300, cy: 250, r: 220, gap: 26, seed: 3 }, { color: C.bone, width: 3.6, weakBelow: .5 })}</g>
    ${stairs(560, 560, 5, 72, 48)}
    <line x1="0" y1="560" x2="600" y2="560" stroke="${C.stepEdge}" stroke-width="4"/>
    <g transform="translate(430 464) scale(-1 1)">${meera('climb')}</g>`,
    '0 0 600 600', 'Months later, Meera climbs the stairs in front of a dense, healthy bone mesh');
}

export function drawCompare(el) {
  el.innerHTML = svg(`    <g id="compare">
      <g transform="translate(0 -380)">
        <circle cx="160" cy="480" r="86" fill="${C.ink}" stroke="#2a3350" stroke-width="2"/>
        ${meshSVG({ cx: 160, cy: 480, r: 86, gap: 17, seed: 11 }, { color: C.bone, width: 2.8 })}
        <text x="160" y="592" text-anchor="middle" class="svg-label">Healthy bone</text>
      </g>
      <g transform="translate(0 -380)">
        <circle cx="440" cy="480" r="86" fill="${C.ink}"/>
        ${porousSVG({ cx: 440, cy: 480, r: 86, gap: 17, seed: 11 }, C.bone)}
        <circle cx="440" cy="480" r="86" fill="none" stroke="${C.demo}" stroke-width="3"/>
        <text x="440" y="592" text-anchor="middle" class="svg-label">Meera's bone</text>
      </g>
    </g>`, '0 0 600 230', 'Healthy bone is a dense mesh; Meera\'s bone has large holes.');
}
