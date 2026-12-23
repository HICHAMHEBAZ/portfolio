import { $, el, whenNear } from './render.js';
import { EPISODES } from './tabaqat-data.js';

const STEPS = ['Sources', 'Script', 'Voice', 'Footage', 'Graphics', 'Edit'];
const poster = (id) => `assets/img/tabaqat/${id}.webp`;
const clip = (id) => `assets/video/tabaqat/${id}.mp4`;
const timecode = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function mountTabaqat() {
  const host = $('#tabaqat-body');
  if (!host) return;

  const video = el('video', { class: 'tq-video', controls: '', playsinline: '', preload: 'none', width: '540', height: '960' });
  const title = el('h3', { class: 'tq-title' });
  const meta = el('p', { class: 'tq-meta' });
  const strata = el('ol', { class: 'tq-strata', 'aria-label': 'Layers of this episode' });
  const picks = EPISODES.map((ep) => pick(ep, () => show(ep)));

  // says so when a file fails; the region stays in the DOM so screen readers hear the change
  const status = el('p', { class: 'tq-status', role: 'status' });
  video.addEventListener('error', () => {
    pending = null;
    status.textContent = 'This video did not load. Try again in a moment.';
  });
  ['loadstart', 'emptied'].forEach((type) => video.addEventListener(type, () => { status.textContent = ''; }));

  let episode = null;
  let pending = null; // start time waiting for metadata

  const play = () => video.play()?.catch(() => {});
  const jump = () => {
    if (pending === null) return;
    video.currentTime = pending;
    pending = null;
    play();
  };

  function seek(start) {
    pending = start;
    if (video.readyState >= 1) { jump(); return; }
    // the file may not be on its way yet, so ask for it now
    if (video.networkState !== HTMLMediaElement.NETWORK_LOADING) {
      video.preload = 'auto';
      video.load();
    }
  }

  function mark(index) {
    [...strata.querySelectorAll('button')].forEach((b, i) => {
      if (i === index) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }

  function follow() {
    if (video.paused && !video.currentTime) return;
    const t = video.currentTime + .25;
    mark(episode.layers.findLastIndex((l) => l.start <= t));
  }

  function show(ep) {
    if (ep === episode && !video.error) return;
    episode = ep;
    pending = null;
    video.pause();
    video.preload = 'none';
    video.poster = poster(ep.id);
    video.src = clip(ep.id);
    video.setAttribute('aria-label', `Tabaqat episode: ${ep.title}`);
    title.textContent = ep.title;
    meta.replaceChildren(el('span', { text: ep.duration }), el('span', { text: 'In Modern Standard Arabic' }));
    strata.replaceChildren(...ep.layers.map((l, i) => stratum(l, i, () => seek(l.start))));
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(EPISODES[i] === ep)));
    reveal(picks[EPISODES.indexOf(ep)]);
  }

  video.addEventListener('loadedmetadata', jump);
  ['playing', 'timeupdate', 'seeked'].forEach((type) => video.addEventListener(type, follow));
  video.addEventListener('ended', () => mark(-1));
  video.addEventListener('play', () => {
    document.querySelectorAll('video').forEach((v) => { if (v !== video) v.pause(); });
  });

  host.replaceChildren(
    el('div', { class: 'tq' }, [
      el('div', { class: 'tq-picks', role: 'group', 'aria-label': 'Episodes' }, picks),
      el('div', { class: 'tq-player' }, [video, status]),
      el('div', { class: 'tq-head' }, [
        el('div', { 'aria-live': 'polite' }, [title, meta]),
        el('img', { class: 'tq-mark', src: 'assets/img/tabaqat/wordmark.svg', alt: 'Tabaqat', width: '3267', height: '1042', loading: 'lazy' }),
      ]),
      strata,
    ]),
    pipeline(),
  );
  show(EPISODES[0]);
  // only the opening of the first episode; the rest waits for the visitor
  whenNear(video, () => { if (video.preload === 'none') video.preload = 'metadata'; });
}

// scrolls the covers' own row, never the page
function reveal(button) {
  const row = button.parentElement;
  if (!row) return;
  const r = row.getBoundingClientRect();
  const b = button.getBoundingClientRect();
  if (b.left < r.left + 6 || b.right > r.right - 6) row.scrollLeft += b.left + b.width / 2 - r.left - r.width / 2;
}

function pick(ep, onPick) {
  const button = el('button', { type: 'button', class: 'tq-pick' }, [
    el('img', { src: poster(ep.id), alt: '', width: '540', height: '960', loading: 'lazy', decoding: 'async' }),
    el('span', { text: ep.title }),
  ]);
  button.addEventListener('click', onPick);
  return button;
}

// --d is the depth: the stylesheet steps each layer in and darkens its paper
function stratum(layer, depth, onPress) {
  const button = el('button', { type: 'button', class: 'tq-layer' }, [
    el('span', { class: 'tq-layer__tag' }, [
      el('span', { class: 'tq-layer__label', text: layer.label }),
      el('span', { class: 'tq-layer__time', text: timecode(layer.start) }),
    ]),
    el('span', { class: 'tq-layer__text', text: layer.text }),
  ]);
  button.addEventListener('click', onPress);
  return el('li', { style: `--d: ${depth}` }, [button]);
}

function pipeline() {
  return el('div', { class: 'tq-make' }, [
    el('div', {}, [
      el('div', { class: 'tq-make__line' }, [
        el('p', { class: 'tq-make__how', id: 'tq-how', text: 'How each one is made' }),
        el('ol', { 'aria-labelledby': 'tq-how' }, STEPS.map((s) => el('li', { text: s }))),
      ]),
      el('p', { class: 'tq-make__note', text: 'One person, one pipeline, one approval at every step.' }),
    ]),
    el('a', { class: 'btn btn--ghost', href: '#cta', 'data-service': 'Content pipelines', text: 'Build a format like this' }),
  ]);
}
