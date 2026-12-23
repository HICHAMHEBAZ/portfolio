// Set pieces in the "Erghad Afewo" grammar: monumental landforms in flat cel
// tones, small isolated silhouettes in var(--land-near), out-of-focus haze.
// Every fill reads its chapter's wash tokens. Built from constants only.

const blur = (id, std) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}"/></filter>`;

const camel = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <path d="M6 30 C8 18 18 12 26 16 C30 4 40 4 44 14 C50 15 54 20 56 24 L64 8 C66 4 72 4 74 8 L72 12 L67 13 L60 30 C58 34 52 35 48 34 L47 58 L43 58 L42 36 L22 36 L20 58 L16 58 L15 36 C8 36 5 34 6 30Z"/>
    <path d="M30 14 C30 4 33 -6 36 -14 C38 -18 42 -18 43 -14 C45 -6 44 4 42 14Z"/>
    <circle cx="39" cy="-19" r="5"/>
  </g>`;

const truck = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})"><g class="truck">
    <path d="M0 52 V20 Q0 14 6 14 H62 V52Z"/>
    <path d="M62 52 V22 Q62 16 68 16 H92 L110 32 H118 Q124 32 124 38 V52Z"/>
    <path d="M70 22 H90 L102 32 H70Z" fill="var(--sun)"/>
    <path d="M0 14 C10 0 50 -6 62 14Z" opacity=".9"/>
    <circle cx="24" cy="54" r="11"/><circle cx="100" cy="54" r="11"/>
  </g></g>`;

export function convoy() {
  return `
  <svg viewBox="0 0 900 120">
    <defs>${blur('b-dust', 14)}</defs>
    <g class="road-dust" filter="url(#b-dust)" opacity=".8">
      <ellipse cx="60" cy="90" rx="110" ry="30" fill="var(--haze)"/><ellipse cx="380" cy="94" rx="100" ry="26" fill="var(--haze-2)"/><ellipse cx="660" cy="92" rx="90" ry="24" fill="var(--haze)"/>
    </g>
    <g fill="var(--land-near)">
      ${truck(140, 40, 1)}${truck(450, 46, .9)}${truck(720, 42, 1.05)}
    </g>
  </svg>`;
}

export function ridges() {
  return `
  <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice">
    <path class="r-far" d="M0 200 L120 150 L230 180 L340 120 L470 170 L590 130 L720 185 L860 110 L980 165 L1110 125 L1240 170 L1360 135 L1440 160 V320 H0Z" fill="var(--land-far)"/>
    <path class="r-near" d="M0 240 L150 205 L290 236 L420 196 L560 240 L700 204 L860 244 L1000 210 L1150 246 L1300 212 L1440 232 V320 H0Z" fill="var(--land-near)"/>
    <path d="M0 282 C360 262 720 286 1080 270 S1440 276 1440 276 V320 H0Z" fill="var(--night)"/>
    <!-- a tiny caravan walks along the slope of the near ridge -->
    <g class="caravan" fill="var(--land-near)">${[0, 1, 2].map((i) => `<g class="camel camel--${i}" transform="translate(${730 + i * 40} ${193 + i * 10})">${camel(0, 0, 0.42)}</g>`).join('')}</g>
  </svg>`;
}

const BUILDERS = { convoy, ridges };

export function mountElements(root = document) {
  root.querySelectorAll('[data-el]').forEach((slot) => {
    const build = BUILDERS[slot.dataset.el];
    if (!build) {
      console.warn(`Unknown element "${slot.dataset.el}"`);
      return;
    }
    slot.innerHTML = build();
  });
}
