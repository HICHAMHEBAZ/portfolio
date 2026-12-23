// Films: the lead film with its "score" (shots lined up under it), then a row of ten more.
import { $, el, svgUse, whenNear } from './render.js';
import { LEAD, SHOTS, FILMS, poster, clip } from './films-data.js';

const PHONE = '(max-width: 759px)';
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// one film at a time, across the whole page
const pauseOthers = (e) => {
  if (e.target.tagName !== 'VIDEO') return;
  document.querySelectorAll('video').forEach((v) => { if (v !== e.target) v.pause(); });
};

const video = (props) => el('video', { preload: 'none', playsinline: '', controls: '', ...props });

/* ---------- part 1: the lead film ---------- */

// says so when a file fails; the region stays in the DOM so screen readers hear the change
function videoStatus(film) {
  const line = el('p', { class: 'video-status', role: 'status' });
  film.addEventListener('error', () => { line.textContent = 'This video did not load. Try again in a moment.'; });
  ['loadstart', 'emptied'].forEach((type) => film.addEventListener(type, () => { line.textContent = ''; }));
  return line;
}

const label = (text) => el('p', { class: 'films__label', text });

function leadHead() {
  return el('div', { class: 'lead__head' }, [
    el('h3', { class: 'lead__title', text: LEAD.title }),
    el('p', { class: 'lead__meta', text: LEAD.meta }),
    label('The brief'),
    el('p', { class: 'lead__text', text: LEAD.brief }),
  ]);
}

function leadNotes() {
  const dropped = LEAD.dropped.map(([name, text]) => el('li', {}, [
    el('s', { text: name }), el('span', { class: 'sr-only', text: ' (dropped)' }), `: ${text}`,
  ]));
  return el('div', { class: 'lead__notes' }, [
    el('div', {}, [label('The rule'), el('p', { class: 'lead__rule', text: LEAD.rule })]),
    el('div', {}, [label('Ideas I dropped'), el('ul', { class: 'lead__dropped' }, dropped)]),
  ]);
}

// the caption is read by screen readers on desktop and shown on phones, where row labels are gone
const cell = (kind, caption, children) => el('div', { class: `shot__cell shot__${kind}` }, [
  el('span', { class: 'shot__cap', text: caption }), ...children,
]);

const still = (name, alt, width, height) => el('img', { src: poster(name), alt, width, height, loading: 'lazy', decoding: 'async' });

function shotColumn(shot, i) {
  const button = el('button', { type: 'button', class: 'shot__play', 'aria-label': `Play shot ${i + 1}, ${shot.name}` }, [
    svgUse('i-play'), el('span', { text: shot.time }),
  ]);
  const column = el('div', { class: 'shot', id: `shot-${i + 1}` }, [
    el('div', { class: 'shot__time' }, [button, el('i', { class: 'shot__head', 'aria-hidden': 'true' })]),
    cell('list', 'Shot list', [
      el('p', { class: 'shot__name' }, [el('strong', { text: shot.name }), el('span', { text: shot.size })]),
      el('p', { class: 'shot__line' }, [
        el('q', { lang: 'ary-Latn', text: shot.line }), ' ', el('span', { text: shot.gloss }),
      ]),
    ]),
    cell('ref', 'Reference', [still(shot.ref, `Reference: ${shot.refAlt}`, '360', '360')]),
    cell('frame', 'Frame', [still(`collar-shot-${i + 1}`, `Frame: ${shot.frameAlt}`, '640', '360')]),
  ]);
  return { column, button };
}

function shotTabs() {
  return SHOTS.map((shot, i) => el('button', {
    type: 'button', role: 'tab', class: 'score__tab', id: `shot-tab-${i + 1}`, 'aria-controls': `shot-${i + 1}`,
  }, [el('b', { text: String(i + 1) }), el('span', { text: shot.name })]));
}

function buildLead() {
  const film = video({ src: clip(LEAD.id), poster: poster(LEAD.id), width: '854', height: '480', 'aria-label': `${LEAD.title}, concept film` });
  whenNear(film, () => { film.preload = 'auto'; }); // under 1 MB, so play starts at once
  const columns = SHOTS.map(shotColumn);
  const tabs = shotTabs();
  const labels = el('div', { class: 'score__labels', 'aria-hidden': 'true' },
    ['Time', 'Shot list', 'Reference', 'Frame'].map((text) => el('span', { class: 'films__label', text })));
  const score = el('div', { class: 'score' }, [
    el('div', { class: 'score__tabs', role: 'tablist', 'aria-label': 'Shots' }, tabs),
    labels,
    ...columns.map((c) => c.column),
  ]);
  bindScore(film, score, columns, tabs);
  const screen = el('div', { class: 'lead__screen' }, [film, videoStatus(film)]);
  const head = leadHead();
  const notes = leadNotes();
  const lead = el('div', { class: 'films__lead' }, [screen, head, notes, score]);
  arrange(lead, screen, head, notes);
  return lead;
}

// DOM order follows what is seen. Only the text moves: moving the video would stop it.
function arrange(lead, screen, head, notes) {
  const phone = window.matchMedia(PHONE);
  const place = () => {
    if (phone.matches) {
      screen.before(head);
      lead.append(notes);
    } else screen.after(head, notes);
  };
  phone.addEventListener('change', place);
  place();
}

function bindScore(film, score, columns, tabs) {
  const phone = window.matchMedia(PHONE);
  let current = 0;
  let frame = 0;
  let pending = null; // shot start waiting for the file

  const select = (i) => {
    current = i;
    columns.forEach(({ column, button }, n) => {
      column.classList.toggle('is-current', n === i);
      if (n === i && score.classList.contains('is-live')) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === i));
      tab.tabIndex = n === i ? 0 : -1;
    });
  };

  // the column under the playhead, and how far across it the head has travelled
  const sync = () => {
    const t = pending ?? film.currentTime;
    const i = SHOTS.reduce((found, shot, n) => (t >= shot.start - 0.05 ? n : found), 0);
    const end = SHOTS[i + 1]?.start ?? LEAD.length;
    const p = Math.min(1, Math.max(0, (t - SHOTS[i].start) / (end - SHOTS[i].start)));
    columns[i].column.style.setProperty('--p', p.toFixed(3));
    select(i);
  };
  const live = (on) => {
    score.classList.toggle('is-live', on);
    if (on) sync();
    else select(current);
  };
  const tick = () => { sync(); frame = requestAnimationFrame(tick); };
  const stop = () => cancelAnimationFrame(frame);

  film.addEventListener('play', () => { stop(); live(true); tick(); });
  film.addEventListener('pause', stop);
  film.addEventListener('ended', () => { stop(); live(false); });
  film.addEventListener('seeked', () => live(true));

  const seek = (i) => {
    if (film.readyState) film.currentTime = SHOTS[i].start;
    else {
      // the file may not be on its way yet, so ask for it now
      pending = SHOTS[i].start;
      if (film.networkState !== HTMLMediaElement.NETWORK_LOADING) {
        film.preload = 'auto';
        film.load();
      }
    }
    live(true);
  };
  film.addEventListener('loadedmetadata', () => {
    if (pending === null) return;
    film.currentTime = pending;
    pending = null;
  });
  film.addEventListener('error', () => { pending = null; stop(); });

  columns.forEach(({ column }, i) => column.addEventListener('click', (event) => {
    // on phones only the button plays; a tap on the pictures should not start anything
    if (phone.matches && !event.target.closest('button')) return;
    seek(i);
    film.play().catch(() => {});
    film.scrollIntoView({ block: 'nearest' });
  }));

  // a tab moves the film too; a paused film stays paused
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => seek(i));
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = (to + tabs.length) % tabs.length;
      seek(next);
      tabs[next].focus();
    });
  });

  // columns are tab panels only while the tabs exist
  const setRoles = () => columns.forEach(({ column }, i) => {
    column.setAttribute('role', phone.matches ? 'tabpanel' : 'group');
    if (phone.matches) {
      column.setAttribute('aria-labelledby', tabs[i].id);
      column.removeAttribute('aria-label');
    } else {
      column.removeAttribute('aria-labelledby');
      column.setAttribute('aria-label', `Shot ${i + 1}, ${SHOTS[i].name}`);
    }
  });
  phone.addEventListener('change', setRoles);
  setRoles();
  select(0);
}

/* ---------- part 2: ten more ---------- */

function buildDialog() {
  const screen = video({ class: 'film-dialog__video' });
  const title = el('h3', { id: 'film-dialog-title', 'aria-live': 'polite' });
  const meta = el('p', { class: 'film-dialog__meta' });
  const brief = el('p', { class: 'film-dialog__brief' });
  const button = (cls, text) => el('button', { type: 'button', class: cls, text });
  const close = button('lightbox__close', '✕');
  close.setAttribute('aria-label', 'Close');
  const prev = button('film-dialog__step', 'Previous film');
  const next = button('film-dialog__step', 'Next film');
  const dialog = el('dialog', { class: 'lightbox film-dialog', 'aria-labelledby': title.id }, [
    el('div', { class: 'lightbox__head' }, [el('div', {}, [title, meta]), close]),
    screen, videoStatus(screen), brief,
    el('div', { class: 'film-dialog__nav' }, [prev, next]),
  ]);
  document.body.append(dialog);

  let index = 0;
  let opener = null;
  const show = (i) => {
    index = (i + FILMS.length) % FILMS.length;
    const film = FILMS[index];
    title.textContent = film.title;
    meta.textContent = `Concept film · ${clock(film.seconds)}`;
    brief.textContent = film.brief;
    dialog.style.setProperty('--r', (film.w / film.h).toFixed(4));
    screen.setAttribute('aria-label', `${film.title}, concept film`);
    screen.poster = poster(film.id);
    screen.src = clip(film.id);
    screen.play().catch(() => {}); // the click was the request; a refusal leaves the controls
  };

  close.addEventListener('click', () => dialog.close());
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', (e) => {
    // on the video the arrows belong to its own controls
    if (e.target === screen) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    screen.pause();
    screen.removeAttribute('src');
    screen.load();
    opener?.focus();
  });

  return (i, from) => {
    opener = from;
    dialog.showModal();
    show(i);
  };
}

function posterItem(film, i, open) {
  const button = el('button', { type: 'button', class: 'poster', 'aria-haspopup': 'dialog', style: `--r: ${(film.w / film.h).toFixed(4)}` }, [
    el('span', { class: 'poster__art' }, [
      el('img', { src: poster(film.id), alt: '', width: String(film.w), height: String(film.h), loading: 'lazy', decoding: 'async' }),
      el('span', { class: 'poster__play', 'aria-hidden': 'true' }, [svgUse('i-play')]),
    ]),
    el('span', { class: 'poster__title', text: film.title }),
    el('span', { class: 'poster__time', text: clock(film.seconds) }),
  ]);
  button.addEventListener('click', () => open(i, button));
  return el('li', {}, [button]);
}

function buildMore() {
  const open = buildDialog();
  return el('div', { class: 'more' }, [
    el('h3', { class: 'more__title', text: 'Ten more, same method.' }),
    el('div', { class: 'more__row', role: 'region', tabindex: '0', 'aria-label': 'Ten more films, scrolls sideways' }, [
      el('ul', {}, FILMS.map((film, i) => posterItem(film, i, open))),
    ]),
    el('div', { class: 'more__ask' }, [
      el('p', { text: 'Have a product and one line about it? That is enough to start.' }),
      el('a', { class: 'btn btn--ghost', href: '#cta', 'data-service': 'AI films' }, ['Ask for a film']),
    ]),
  ]);
}

export function mountFilms() {
  const host = $('#films-body');
  if (!host) return;
  document.addEventListener('play', pauseOthers, true);
  host.replaceChildren(buildLead(), buildMore());
}
