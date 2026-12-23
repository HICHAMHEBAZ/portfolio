// Ambient scenery for each section, in the "Erghad Afewo" grammar: one light
// source, a low wide horizon, a few silhouettes, big empty colour. It moves gently while on screen (css/motion.css):
//   proof   - road blue: a high sun, a walker on the far ridge
//   tafilalt- magenta dusk: low coral sun, an acacia on the ridge
//   okla    - night green: the black eclipse sun, steam off the plate
//   wa3i    - alarm red: questions hanging in the red air
//   method  - magenta: haze over the road, tracks behind the convoy
//   notes   - tent indigo: the night circle, a lamp in the tent door
//   offer   - amber noon: sun and acacia
//   faq     - amber: one figure resting on a mound, looking at the horizon
//   cta     - eclipse: the ⵣ drawn in stars, a flock crossing the ringed sun
// Built from constants only (no user input), so innerHTML is safe here.
import { rng, twinkle } from './seam-art.js';
import { land, sun, haze, figure, sitter, acacia, tent, moundPath } from './film-props.js';

const vars = (o) => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';');

// ---------- Ch. 03: road blue ----------
export const roadSun = () => `
  ${sun(80, 16, 'clamp(80px, 9vw, 150px)')}
  ${haze([[8, 70, '40vw', '16vw', 'haze-2'], [70, 64, '34vw', '12vw']])}
  ${land(3, { far: 150, near: 236, props: figure(1180, 192, 62, { lean: -2 }) })}`;

// ---------- Tafilalt: magenta dusk ----------
export const duskSun = () => `
  ${sun(84, 12, 'clamp(150px, 20vw, 320px)')}
  ${haze([[60, 58, '44vw', '14vw'], [-6, 74, '36vw', '12vw', 'haze-2']])}
  ${land(5, { far: 210, near: 256, rim: true, props: acacia(1412, 260, 80) })}`;

// ---------- Okla: night green, steam off the plate ----------
function wisps() {
  return [0, 1, 2].map((i) => {
    const x = 70 + i * 70;
    return `<path class="wisp wisp--${i}" d="M${x} 400 C${x - 40} 330 ${x + 50} 290 ${x + 10} 220 S${x - 30} 120 ${x + 20} 30"/>`;
  }).join('');
}

export const greenSun = () => `
  ${sun(84, 7, 'clamp(70px, 8vw, 130px)', 'eclipse')}
  ${haze([[50, 70, '50vw', '14vw', 'haze-2']])}
  <div class="steam"><svg viewBox="0 0 360 420">${wisps()}</svg></div>
  ${land(9, { far: 210, near: 258 })}`;

// ---------- Wa3i: alarm red, questions in the air ----------
// [glyph, size rem, x %, y %, style]; one hot question, the rest pale
// x and y are within the fan's half (.qs), so no glyph ever crosses the story
const QUESTIONS = [
  ['?', 16, 70, 0, 'outline'], ['؟', 8, 4, 4, 'pale'], ['?', 5, 44, 3, 'pale'],
  ['؟', 10, 86, 62, 'outline'], ['?', 7, 2, 70, 'pale'], ['?', 6, 40, 82, 'hot'],
  ['؟', 4, 1, 36, 'pale'],
];

export function alarmSky() {
  const qs = QUESTIONS.map(([g, size, x, y, kind]) => `<span class="q q--${kind}" style="${vars({
    size: `${size}rem`, x: `${x}%`, y: `${y}%`,
  })}">${g}</span>`).join('');
  return `<div class="qs">${qs}</div>${land(13, { far: 210, near: 258 })}`;
}

// ---------- method: haze over the road ----------
export const wind = () => haze([[70, 10, '40vw', '16vw', 'haze-2']]);

export function trail() {
  return '<svg viewBox="0 0 1000 14" preserveAspectRatio="none"><path d="M0 3 H1000"/><path d="M0 11 H1000"/></svg>';
}

// ---------- Ch. 09: tent indigo, the night circle ----------
function stars(seed, n, h = 600) {
  const rnd = rng(seed);
  const dots = Array.from({ length: n }, () => {
    rnd(); rnd(); // two draws kept so the stars stay where they were
    return `<circle cx="${(rnd() * 1000).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(0.6 + rnd() * 1.4).toFixed(1)}"/>`;
  });
  return `<svg class="stars" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice"><g fill="var(--sun)">${twinkle(dots)}</g></svg>`;
}

export const tentNight = () => `
  ${stars(61, 40, 340)}
  ${land(17, { far: 170, near: 236, props: `${tent(1160, 214, 220)}${sitter(1010, 236, 70)}${sitter(1300, 236, 64, true)}` })}`;

// ---------- Ch. 06: amber noon ----------
export const noon = () => `
  ${sun(78, 10, 'clamp(90px, 11vw, 170px)')}
  ${haze([[-8, 62, '40vw', '14vw', 'haze-2']])}
  ${land(23, { far: 170, near: 238, props: acacia(220, 186, 150) })}`;

// ---------- Ch. 07: one figure resting on a mound ----------
export const rest = () => `
  ${haze([[66, 50, '36vw', '14vw']])}
  ${land(31, {
    far: 190, near: 252,
    front: `<path class="s-land__near" d="${moundPath(37, 1220, 150, 140)}"/>${figure(1220, 158, 150, { lean: 2 })}`,
  })}`;

// ---------- Ch. 08: the finale ----------
// ⵣ (yaz), the Amazigh sign from the logo, drawn as a constellation
const YAZ = [[0, -70], [0, 70], [-46, -70], [-30, -36], [0, -24], [30, -36], [46, -70], [-46, 70], [-30, 36], [0, 24], [30, 36], [46, 70]];
const YAZ_PATH = 'M0 -70 L0 70 M-46 -70 L-30 -36 L0 -24 L30 -36 L46 -70 M-46 70 L-30 36 L0 24 L30 36 L46 70';

function yaz() {
  const pts = YAZ.map(([x, y]) => `<circle class="yaz__star" cx="${x}" cy="${y}" r="2.6"/>`).join('');
  return `<div class="yaz"><svg viewBox="-60 -84 120 168"><path class="yaz__line" pathLength="1" d="${YAZ_PATH}"/>${pts}</svg></div>`;
}

export function finale() {
  const rnd = rng(71);
  const birds = Array.from({ length: 9 }, (_, i) => {
    // a loose V, leader up front
    const row = Math.ceil(i / 2);
    const side = i % 2 ? -1 : 1;
    const x = 300 - row * 34 + rnd() * 10;
    const y = 120 + side * row * 18 + rnd() * 10;
    return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(0.8 + rnd() * 0.5).toFixed(2)})"><path class="bird bird--${i % 3}" d="M-18 0 Q-9 -10 0 0 Q9 -10 18 0 Q9 -4 0 4 Q-9 -4 -18 0Z"/></g>`;
  }).join('');
  return `${stars(83, 50, 380)}${yaz()}<div class="flock"><svg viewBox="0 0 340 240"><g fill="var(--land-near)">${birds}</g></svg></div>`;
}

export const AMBIENT = { roadSun, duskSun, greenSun, alarmSky, wind, trail, tentNight, noon, rest, finale };
