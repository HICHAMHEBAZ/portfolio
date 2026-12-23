// Chapter seams: the cuts between scenes, drawn the way "Erghad Afewo" stages
// its transitions: walls of cel-shaded dust between one scene and the next.
// Every layer is its own SVG; the ink line has a still "boil" displacement.

const W = 1440;
const H = 360; // short, so a wide shallow seam still shows the crest of its farthest bank
const DEPTH = 1000; // banks fill far below the frame so parallax never shows a gap

// Each seam bridges one film wash to the next: its front bank lands on the
// --sky-1 of the scene below, so the dust dissolves straight into that sky.
export const SEAMS = {
  // brands strip (night) -> the work (road blue)
  rise: {
    sky: ['#090420', '#4fc8ea'], ink: '#0c2a5e',
    banks: [['#312c70', '#2e2e7b'], ['#0c57ae', '#234fb5'], ['#1ca9e4', '#0c57ae'], ['#4fc8ea', '#1ca9e4']],
    birds: '#f5e1b0',
  },
  // last case (alarm red) -> the films (indigo): the house lights go down, a moon and stars come up
  lights: {
    sky: ['#730c0f', '#2e2e7b'], ink: '#070120',
    banks: [['#b5161a', '#730c0f'], ['#5a1030', '#312c70'], ['#312c70', '#2e2e7b'], ['#4a4e99', '#2e2e7b']],
    stars: true, sun: 'moon', birds: '#070120',
  },
  // method (magenta) -> the offer (amber): out into the morning
  daybreak: {
    sky: ['#e951c5', '#fdc82f'], ink: '#1d142c',
    banks: [['#e951c5', '#b335a7'], ['#f7936d', '#e951c5'], ['#fbb070', '#f7936d'], ['#fed66a', '#fdc82f']],
    sun: 'noon', birds: '#1d142c',
  },
  // faq (amber) -> writing (indigo): the day burns down to dusk
  dawn: {
    sky: ['#fdb52b', '#4a4e99'], ink: '#0a0427',
    banks: [['#fdb52b', '#fbb070'], ['#e951c5', '#b335a7'], ['#5645b1', '#4657b0'], ['#4a4e99', '#2e2e7b']],
    birds: '#0a0427',
  },
};

// deterministic noise so the clouds look the same on every visit
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// a dust bank: big billows along a baseline, smaller curls riding on top.
// Returned as circles + a body rect so the union has no inner lines.
function billows(seed, base, rMin, rMax) {
  const rnd = rng(seed);
  const shapes = [`<rect x="-300" y="${base}" width="${W + 600}" height="${DEPTH - base}"/>`];
  let x = -240;
  while (x < W + 240) {
    const r = rMin + rnd() * (rMax - rMin);
    const cy = base + (rnd() - 0.3) * r * 0.5;
    shapes.push(`<circle cx="${x.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}"/>`);
    if (rnd() > 0.45) {
      const cr = r * (0.35 + rnd() * 0.25);
      shapes.push(`<circle cx="${(x + (rnd() - 0.5) * r).toFixed(0)}" cy="${(cy - r * 0.75).toFixed(0)}" r="${cr.toFixed(0)}"/>`);
    }
    x += r * (0.9 + rnd() * 0.6);
  }
  return shapes.join('');
}

const layer = (cls, body, extra = '') =>
  `<div class="seam__layer ${cls}"${extra}><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" overflow="visible">${body}</svg></div>`;

// three flat tones like a cel: lit rim, shadow body, and a deep core low down.
// Depth comes from colour (rear banks are closer to the sky tone), not opacity,
// so nothing behind them ghosts through.
// Only the crest band boils; the solid body below it is drawn unfiltered, which
// keeps the filter to a strip instead of the whole layer.
const BOIL_ABOVE = 320;
const BOIL_BELOW = 170;

const boilFilter = (id, base) => `
  <filter id="${id}" filterUnits="userSpaceOnUse" x="-320" y="${base - BOIL_ABOVE}" width="${W + 640}" height="${BOIL_ABOVE + BOIL_BELOW}">
    <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="1"/>
    <feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;

function bankLayer(key, i, [lit, shade], ink) {
  const id = `${key}-b${i}`;
  const base = 168 + i * 56;
  const shapes = billows(i * 97 + key.length * 13, base, 34 + i * 8, 78 + i * 12);
  const body = base + BOIL_BELOW - 20;
  // the farthest bank holds still: nobody reads its edge, and it saves a filter pass
  const boils = i > 0;
  return layer('seam__bank', `
    <defs><clipPath id="${id}">${shapes}</clipPath>${boils ? boilFilter(`${id}-f`, base) : ''}</defs>
    <rect x="-320" y="${body}" width="${W + 640}" height="${DEPTH - body}" fill="${shade}"/>
    <rect x="-320" y="${body}" width="${W + 640}" height="${DEPTH - body}" fill="${ink}" opacity=".18"/>
    <g${boils ? ` filter="url(#${id}-f)"` : ''}>
      <g fill="${lit}">${shapes}</g>
      <g clip-path="url(#${id})">
        <g fill="${shade}" transform="translate(22 34)">${shapes}</g>
        <g fill="${ink}" opacity=".18" transform="translate(40 120)">${shapes}</g>
      </g>
    </g>`, ` data-depth="${i}"`);
}

function sunLayer(kind) {
  if (kind === 'moon') {
    return layer('seam__sun', `<g transform="translate(360 76)"><circle r="40" fill="#fefecb"/><circle r="36" cx="14" cy="-7" fill="#2e2e7b"/></g>`);
  }
  return layer('seam__sun', `<g transform="translate(720 120)"><circle r="130" fill="#fefecb" opacity=".4" filter="url(#soft)"/><circle r="82" fill="#fefecb"/></g>`);
}

// stars blink in three groups, so a whole sky costs three animations
export const twinkle = (dots) => [0, 1, 2].map((g) => `<g class="tw tw--${g}">${dots.filter((_, i) => i % 3 === g).join('')}</g>`).join('');

function starsLayer() {
  const rnd = rng(7);
  const dots = Array.from({ length: 70 }, (_, i) => {
    const r = (0.8 + rnd() * 1.8).toFixed(1);
    rnd();
    return `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 180).toFixed(0)}" r="${r}"/>`;
  });
  return layer('seam__stars', `<g fill="#fefecb">${twinkle(dots)}</g>`);
}

function birdsLayer(color) {
  const rnd = rng(31);
  const birds = Array.from({ length: 9 }, (_, i) => {
    const x = 120 + i * 120 + rnd() * 80;
    const y = 50 + rnd() * 110;
    const s = 0.6 + rnd() * 0.9;
    rnd();
    return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><path class="bird bird--${i % 3}" d="M-18 0 Q-9 -10 0 0 Q9 -10 18 0 Q9 -4 0 4 Q-9 -4 -18 0Z"/></g>`;
  });
  return layer('seam__birds', `<g fill="${color}">${birds.join('')}</g>`);
}

export function buildSeam(key) {
  const s = SEAMS[key];
  if (!s) return '';
  const banks = s.banks.map((b, i) => bankLayer(key, i, b, s.ink));
  return `
    ${s.stars ? starsLayer() : ''}
    ${s.sun ? sunLayer(s.sun) : ''}
    ${s.birds ? birdsLayer(s.birds) : ''}
    ${banks.join('')}`;
}

export const seamSky = (key) => SEAMS[key]?.sky;
