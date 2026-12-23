import { PROJECTS, SERVICES, PROCESS, FAQ, PROFILE, WRITING, WHATSAPP_TEXT, imgPath } from './data.js';

export const $ = (sel, root = document) => root.querySelector(sel);

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'style') node.style.cssText = v;
    else node.setAttribute(k, v);
  });
  children.forEach((c) => node.append(c));
  return node;
}

// Runs once when a block is about one screen away. Skipped when the visitor saves data.
export function whenNear(node, run) {
  if (navigator.connection?.saveData || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    run();
  }, { rootMargin: '100% 0px' });
  io.observe(node);
}

export const svgUse = (id) => {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `#${id}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
};

// widths of the two copies; the Dactylo banner is wide and shown cropped to its height
const widths = (file) => (file === 'dactylo.webp' ? [960, 1600] : [480, 800]);
// the browser picks the 480px copy (scripts/make-sizes.py) when that is sharp enough
const img = (file, alt = '', extra = {}) => el('img', { sizes: '(max-width: 760px) 80vw, 480px', srcset: `${imgPath(`w480/${file}`)} ${widths(file)[0]}w, ${imgPath(file)} ${widths(file)[1]}w`, src: imgPath(file), alt, loading: 'lazy', decoding: 'async', draggable: 'false', ...extra });
const project = (id) => PROJECTS.find((p) => p.id === id);

function renderProfile() {
  document.querySelectorAll('[data-profile]').forEach((node) => {
    const value = PROFILE[node.dataset.profile];
    if (!value) return;
    node.textContent = value;
    if (node.tagName === 'A' && node.dataset.profile === 'email') node.href = `mailto:${value}`;
  });
  document.querySelectorAll('[data-link]').forEach((a) => {
    const url = PROFILE[a.dataset.link];
    if (url) a.href = url;
    // a profile without a link yet is hidden rather than left as a dead "#"
    else if (a.dataset.link in PROFILE) a.closest('li')?.remove();
  });
  renderWhatsApp();
  $('#year').textContent = new Date().getFullYear();
}

export const whatsappUrl = (text = WHATSAPP_TEXT) => `https://wa.me/${PROFILE.whatsapp}?text=${encodeURIComponent(text)}`;

// the WhatsApp button and inline link only appear once PROFILE.whatsapp has a number
function renderWhatsApp() {
  if (!/^\d{8,15}$/.test(PROFILE.whatsapp || '')) return;
  document.querySelectorAll('#cta-wa, [data-wa]').forEach((a) => { a.href = whatsappUrl(); });
  $('#cta-chat').hidden = false;
  $('#cta-wa-inline').hidden = false;
}

function renderCredits() {
  $('#credits').replaceChildren(...PROJECTS.map((p) => el('span', {}, [p.title, el('small', { text: p.tag })])));
}

function renderReel() {
  const track = $('#work-track');
  track.replaceChildren(); // drops the baked copy (scripts/bake.mjs)
  PROJECTS.forEach((p, i) => {
    track.append(el('div', { class: 'frame' }, [
      el('button', { 'data-open': p.id, 'aria-label': `Open ${p.title}, ${p.tag}` }, [
        el('div', { class: 'frame__img' }, [
          img(p.cover, '', { width: '800', height: '1000', sizes: p.cover === 'dactylo.webp' ? '960px' : '(max-width: 760px) 70vw, 320px' }),
          el('span', { class: 'frame__no', text: String(i + 1).padStart(2, '0') }),
        ]),
        el('div', { class: 'frame__meta' }, [
          el('div', {}, [el('h3', { text: p.title }), el('p', { text: `${p.tag} · ${p.gallery.length} ${p.gallery.length > 1 ? 'visuals' : 'visual'}` })]),
          el('span', { text: p.year }),
        ]),
      ]),
    ]));
  });
  track.append(el('div', { class: 'frame frame--end' }, [
    el('p', { text: 'Yours could be next.' }),
    el('a', { class: 'btn btn--solid', href: '#cta' }, ['Start a project', svgUse('i-arrow')]),
  ]));
}

export function slideNodes(gallery, title) {
  return gallery.map((file, i) => el('div', { class: 'carousel__slide', role: 'group', 'aria-roledescription': 'slide' }, [img(file, `${title}, visual ${i + 1}`, { sizes: '1600px' })]));
}

// challenge -> idea -> what I made: the story beats under each case title
function renderCaseStories() {
  document.querySelectorAll('[data-case]').forEach((host) => {
    const p = project(host.dataset.case);
    if (!p) return;
    host.querySelector('.story-beats')?.remove(); // the baked copy
    host.append(
      el('dl', { class: 'story-beats' }, [
        el('div', {}, [el('dt', { text: 'The challenge' }), el('dd', { text: p.challenge })]),
        el('div', {}, [el('dt', { text: 'The idea' }), el('dd', { text: p.idea })]),
        el('div', {}, [el('dt', { text: 'My part' }), el('dd', { text: p.role.join(', ') })]),
      ]),
      el('button', { class: 'btn btn--ghost', 'data-open': p.id }, [`See all ${p.gallery.length} visuals`, svgUse('i-arrow')]),
    );
  });
  const wa3i = project('wa3i');
  $('#wa3i-fan').append(...wa3i.gallery.map((file, i) => el('button', {
    'data-open': 'wa3i', 'data-fan': i, 'aria-label': `Open Wa3i Media slide ${i + 1}`,
  }, [img(file, '')])));
}

export function oklaImages() {
  return project('okla').gallery.map((file, i) => img(file, `Okla Bio post ${i + 1}`));
}

function renderMethod() {
  $('#process-steps').replaceChildren(...PROCESS.map((s, i) => el('li', { class: 'step' }, [
    el('span', { class: 'step__n', text: String(i + 1).padStart(2, '0') }),
    el('h3', { text: s.step }),
    el('p', { text: s.text }),
  ])));
}

// deliverables fold away on phones and stay open, without a toggle, on wider screens
function foldOnPhone(nodes) {
  const phone = window.matchMedia('(max-width: 760px)');
  const sync = () => nodes.forEach((n) => { n.open = !phone.matches; });
  phone.addEventListener('change', sync);
  sync();
}

function renderServices() {
  $('#services-grid').replaceChildren(...SERVICES.map((s) => el('li', { class: 'service' }, [
    el('span', { class: 'service__num', text: s.num, 'aria-hidden': 'true' }),
    el('h3', { text: s.title }),
    el('p', { text: s.text }),
    el('details', { class: 'service__more' }, [
      el('summary', { text: 'What you get' }),
      el('ul', {}, s.deliverables.map((d) => el('li', { text: d }))),
      el('p', { class: 'service__fit', text: `Good for: ${s.fit}` }),
    ]),
    el('a', { class: 'service__cta', href: '#cta', 'data-service': s.title }, ['Ask about this', svgUse('i-arrow')]),
  ])));
  foldOnPhone([...document.querySelectorAll('.service__more')]);
}

// Writing: each subject is a cassette on the shelf, a label and not a link
const reel = () => el('span', { class: 'tape__reel' }, [el('i')]);

function renderWriting() {
  $('#tapes').replaceChildren(...WRITING.map((w, i) => el('li', { class: 'tape' }, [
    el('div', { class: 'tape__shell', 'aria-hidden': 'true' }, [
      el('div', { class: 'tape__label' }, [
        el('span', { class: 'tape__side', text: w.side }),
        el('span', { class: 'tape__topic', text: `No. ${String(i + 1).padStart(2, '0')} · ${w.topic}` }),
        el('span', { class: 'tape__title', text: w.title }),
      ]),
      el('div', { class: 'tape__window' }, [reel(), el('span', { class: 'tape__ribbon' }), reel()]),
      el('span', { class: 'tape__foot' }),
    ]),
    el('h3', { class: 'sr-only', text: w.title }),
    el('p', { class: 'tape__hook', text: w.hook }),
  ])));
}

function renderFaq() {
  $('#faq-list').replaceChildren(...FAQ.map((f) => el('details', { class: 'faq__item' }, [
    el('summary', {}, [f.q, el('i', { 'aria-hidden': 'true' })]),
    el('div', { class: 'faq__answer' }, [el('p', { text: f.a })]),
  ])));
}

// the carousel's giant numeral: each section's number stands behind its headline, counted in page order
function renderNumerals() {
  document.querySelectorAll('section[data-chapter]:not(.hero)').forEach((section, i) => {
    const head = section.querySelector('.chapter-head, .cta__head');
    if (!head) return;
    head.prepend(el('span', { class: 'numeral', 'aria-hidden': 'true', text: String(i + 1).padStart(2, '0') }));
  });
}

// one accent word per headline, in the section's hot colour
function renderAccents() {
  document.querySelectorAll('.h-display[data-accent]').forEach((h) => {
    const words = h.textContent.trim().split(/(\s+)/);
    h.replaceChildren(...words.map((w) => (w === h.dataset.accent ? el('span', { class: 'w--accent', text: w }) : w)));
  });
}

export function renderAll() {
  renderProfile();
  renderCredits();
  renderReel();
  renderCaseStories();
  renderMethod();
  renderWriting();
  renderServices();
  renderFaq();
  renderNumerals();
  renderAccents();
}
