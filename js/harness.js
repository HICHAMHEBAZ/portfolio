import { el, svgUse, $ } from './render.js';
import { LINE, SCALE_MAX, TICKS, PHONE_TICKS, STYLES } from './harness-data.js';

const APP_URL = 'https://ads-harness-production.up.railway.app';
const DOT_GAP = { wide: 12.5, phone: 10.5 }; // centre to centre: a dot plus a sliver of ground
const ROW_MIN = { wide: 38, phone: 28 }; // a row with few dots needs no more
const HIT = 14; // pointer snaps to the nearest dot this close, so clusters stay reachable

// square root keeps the crowded first weeks apart without hiding the year-long runs
const at = (days) => Math.sqrt(days / SCALE_MAX);
const pct = (days) => `${(at(days) * 100).toFixed(2)}%`;
const past = (s) => s.days.filter((d) => d > LINE).length;
const longest = (s) => Math.max(...s.days);
const rows = () => [...STYLES].sort((a, b) => past(b) - past(a) || longest(b) - longest(a));

// the sentences of beats 1 to 3; scripts/bake.mjs writes the same ones into index.html
export const COPY = {
  problem: [
    ['On your own', 'No team and no budget to waste. Every test starts from a blank page and a guess.'],
    ['At an agency', 'The client asks why this ad. The answer is a folder of screenshots.'],
  ],
  both: 'The public ad library shows what is running. It does not show what has lasted, so you check start dates by hand.',
  statement: 'Few people pay for months to run an ad that loses money.',
  idea: ['So I draw a line at ', `${LINE} days`, ' and study only what crosses it.'],
  result: '60 ads for one product. 7 crossed the line.',
  reading: 'What I read in it: people talking to camera and cash-on-delivery offers last. Catalogues do not.',
  caveat: 'One small sample, read on 6 December 2026. A long run is a hint, not proof: there is no spend, reach or sales data in it.',
};

/* ---------- beats 1 and 2 ---------- */
const label = (text) => el('h3', { class: 'hn-label', text });

const beat = (name, children) => el('div', { class: `hn-beat hn-beat--${name}` }, children);

function problem() {
  const side = (who, text) => el('div', {}, [el('h4', { text: who }), el('p', { text })]);
  return beat('problem', [
    label('The problem'),
    el('div', { class: 'hn-problem' }, [
      ...COPY.problem.map(([who, text]) => side(who, text)),
      el('p', { class: 'hn-problem__both', text: COPY.both }),
    ]),
  ]);
}

function idea() {
  return beat('idea', [
    label('The idea'),
    el('div', {}, [
      el('p', { class: 'hn-statement', text: COPY.statement }),
      el('p', { class: 'hn-idea__body' }, [COPY.idea[0], el('strong', { text: COPY.idea[1] }), COPY.idea[2]]),
    ]),
  ]);
}

/* ---------- beat 3: the dot plot ---------- */
const swatch = (kind, text) => el('li', {}, [el('i', { class: `hn-dot hn-dot--${kind}`, 'aria-hidden': 'true' }), text]);

function dotButton(style, days, isEntry) {
  const b = el('button', {
    type: 'button', class: 'hn-hit', tabindex: isEntry ? '0' : '-1',
    'aria-label': `${style.name}, ${days} days`, style: `--x:${pct(days)}`,
  }, [el('i', { class: `hn-dot hn-dot--${days > LINE ? 'past' : 'not'}` })]);
  b.dataset.days = days;
  return b;
}

function row(style, top) {
  const sorted = [...style.days].sort((a, b) => a - b);
  const strip = el('div', { class: 'hn-strip' }, sorted.map((d, i) => dotButton(style, d, i === sorted.length - 1)));
  // only the longest run of all is named on the chart, the rest is in the tooltip and table
  if (longest(style) === top) {
    strip.append(el('span', { class: 'hn-direct', text: `${top} days`, style: `--x:${pct(top)}`, 'aria-hidden': 'true' }));
  }
  return el('div', { class: 'hn-row', role: 'group', 'aria-label': `${style.name}: ${past(style)} of ${style.days.length} past ${LINE} days. Arrow keys move between ads.` }, [
    el('p', { class: 'hn-row__label', 'aria-hidden': 'true' }, [
      el('span', { text: style.name }),
      el('span', { class: 'hn-row__count', text: `${past(style)} of ${style.days.length}` }),
    ]),
    strip,
  ]);
}

const scaleRow = (cls, children) => el('div', { class: `hn-scale ${cls}`, 'aria-hidden': 'true' }, [
  el('span'), el('div', { class: 'hn-scale__track' }, children),
]);

function plot() {
  const top = Math.max(...STYLES.map(longest));
  const ticks = TICKS.map((t) => el('span', {
    class: `hn-tick${PHONE_TICKS.includes(t) ? '' : ' hn-tick--wide'}`, text: String(t), style: `--x:${pct(t)}`,
  }));
  return el('div', { class: 'hn-plot', style: `--line:${pct(LINE)}` }, [
    scaleRow('hn-scale--top', [el('span', { class: 'hn-linename', text: `${LINE} days` })]),
    ...rows().map((s) => row(s, top)),
    scaleRow('hn-scale--axis', [...ticks, el('span', { class: 'hn-axis', text: 'Days running' })]),
    el('div', { class: 'hn-tip', hidden: '', 'aria-hidden': 'true' }),
  ]);
}

function table() {
  const cells = (tag, values) => el('tr', {}, values.map((v, i) => el(i === 0 || tag === 'th' ? 'th' : 'td', { scope: tag === 'th' ? 'col' : i === 0 ? 'row' : undefined, text: String(v) })));
  return el('details', { class: 'hn-numbers' }, [
    el('summary', { text: 'See the numbers' }),
    el('table', {}, [
      el('caption', { class: 'sr-only', text: 'Ads by style and days running' }),
      el('thead', {}, [cells('th', ['Ad style', 'Ads', 'Past 60 days', 'Longest'])]),
      el('tbody', {}, rows().map((s) => cells('td', [s.name, s.days.length, past(s), `${longest(s)} days`]))),
    ]),
  ]);
}

function result() {
  return beat('result', [
    label('The result'),
    el('div', { class: 'hn-result__head' }, [
      el('h3', { text: COPY.result }),
      el('p', { text: 'Each dot is one ad. Further right means it has been running longer.' }),
      el('ul', { class: 'hn-key', 'aria-label': 'Key' }, [swatch('past', 'Past 60 days'), swatch('not', 'Not yet')]),
    ]),
    el('div', { class: 'hn-result__chart' }, [plot(), table()]),
    el('div', { class: 'hn-result__notes' }, [
      el('p', { class: 'hn-reading', text: COPY.reading }),
      el('p', { class: 'hn-caveat', text: COPY.caveat }),
    ]),
  ]);
}

/* ---------- beat 4 ---------- */
function gives() {
  const steps = ['Type a product', 'See what stayed up, and why', 'Get a script: hook, scenes, offer, call to action, and the ad it came from'];
  return beat('gives', [
    label('What it gives you'),
    el('div', {}, [
      el('ol', { class: 'hn-steps' }, steps.map((text, i) => el('li', {}, i ? [svgUse('i-arrow'), el('span', { text })] : [el('span', { text })]))),
      el('div', { class: 'hn-actions' }, [
        el('a', { class: 'btn btn--solid hn-try', href: APP_URL, target: '_blank', rel: 'noopener' }, ['Try ads harness', svgUse('i-arrow')]),
        el('a', { class: 'btn btn--ghost', href: '#cta', 'data-service': 'Ads that convert' }, ['Ask about ads']),
        el('img', { class: 'hn-logo', src: 'assets/img/ads-harness.svg', alt: 'ads harness', width: '148', height: '18', loading: 'lazy' }),
      ]),
      el('p', { class: 'hn-micro', text: 'Early access. No account, no card. One code gives one search.' }),
    ]),
  ]);
}

/* ---------- beeswarm: deterministic, nearest free slot above or below the midline ---------- */
function swarm(strip) {
  const width = strip.clientWidth;
  if (!width) return;
  const size = window.matchMedia('(max-width: 600px)').matches ? 'phone' : 'wide';
  const placed = [];
  strip.querySelectorAll('.hn-hit').forEach((dot) => {
    const x = at(Number(dot.dataset.days)) * width;
    const free = (y) => placed.every((p) => Math.hypot(p.x - x, p.y - y) >= DOT_GAP[size]);
    let y = 0;
    for (let k = 1; !free(y); k += 1) y = (k % 2 ? -1 : 1) * Math.ceil(k / 2);
    placed.push({ x, y, dot });
  });
  const ys = placed.map((p) => p.y);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  strip.style.setProperty('--h', `${Math.max(ROW_MIN[size], Math.ceil(hi - lo) + 22)}px`);
  placed.forEach((p) => p.dot.style.setProperty('--dy', `${(p.y - (hi + lo) / 2).toFixed(1)}px`));
  const direct = strip.querySelector('.hn-direct');
  if (direct) direct.style.setProperty('--dy', placed[placed.length - 1].dot.style.getPropertyValue('--dy'));
}

/* ---------- tooltip, pointer snapping and arrow keys ---------- */
function interact(root) {
  const tip = $('.hn-tip', root);
  let lit = null;

  const hide = () => {
    lit?.classList.remove('is-lit');
    lit = null;
    tip.hidden = true;
  };
  const show = (dot) => {
    if (dot === lit) return;
    hide();
    lit = dot;
    dot.classList.add('is-lit');
    tip.textContent = dot.getAttribute('aria-label');
    tip.hidden = false;
    const box = root.getBoundingClientRect();
    const d = dot.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const x = Math.min(Math.max(d.left + d.width / 2 - box.left, half), box.width - half);
    tip.style.setProperty('--tx', `${x}px`);
    tip.style.setProperty('--ty', `${d.top + d.height / 2 - box.top}px`);
  };
  const nearest = (strip, e) => {
    let best = null;
    let min = HIT;
    strip.querySelectorAll('.hn-hit').forEach((dot) => {
      const r = dot.getBoundingClientRect();
      const dist = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
      if (dist < min) { min = dist; best = dot; }
    });
    return best;
  };

  root.querySelectorAll('.hn-strip').forEach((strip) => {
    const point = (e) => {
      const dot = nearest(strip, e);
      if (dot) show(dot); else hide();
    };
    strip.addEventListener('pointermove', point);
    strip.addEventListener('pointerdown', point);
    strip.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hide(); });
    strip.addEventListener('focusin', (e) => show(e.target));
    strip.addEventListener('focusout', hide);
    strip.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { hide(); return; }
      const dots = [...strip.querySelectorAll('.hn-hit')];
      const i = dots.indexOf(e.target);
      const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: dots.length - 1 }[e.key];
      if (i < 0 || next === undefined) return;
      e.preventDefault();
      const dot = dots[Math.min(Math.max(next, 0), dots.length - 1)];
      dots.forEach((d) => { d.tabIndex = d === dot ? 0 : -1; });
      dot.focus();
    });
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.hn-strip')) hide(); });
  return hide;
}

export function mountHarness() {
  const host = $('#harness-body');
  if (!host) return;
  host.replaceChildren(problem(), idea(), result(), gives());

  const chart = $('.hn-plot', host);
  const hide = interact(chart);
  // vertical positions depend on the strip width; horizontal ones are percentages
  let width = 0;
  new ResizeObserver(() => {
    if (chart.clientWidth === width) return;
    width = chart.clientWidth;
    hide();
    chart.querySelectorAll('.hn-strip').forEach(swarm);
  }).observe(chart);
}
