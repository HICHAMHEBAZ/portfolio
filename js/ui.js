import { PROJECTS, PROFILE } from './data.js';
import { Carousel } from './carousel.js';
import { $, slideNodes, el } from './render.js';
import { showSent } from './confirm.js';

export function initNav() {
  const nav = $('#nav');
  const burger = $('#burger');
  const links = [...document.querySelectorAll('.nav__links a')];
  const sticky = $('.sticky-cta');
  let lastY = window.scrollY;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const goingDown = y > lastY && y > 400;
    nav.classList.toggle('is-hidden', goingDown && !nav.classList.contains('is-open'));
    sticky?.classList.toggle('is-shown', y > window.innerHeight * 0.8);
    nav.classList.toggle('is-solid', y > 40);
    lastY = y;
  }, { passive: true });

  const close = () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  };
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  links.forEach((a) => a.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // the floating button would sit on top of the forms, so it steps aside while #cta is on screen
  const cta = document.getElementById('cta');
  if (sticky && cta) {
    new IntersectionObserver(([entry]) => sticky.classList.toggle('is-away', entry.isIntersecting)).observe(cta);
  }

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  // sections without a nav link are watched too, so the last highlight clears on them
  ['top', 'proof', 'films', 'ads-harness', 'tabaqat', 'method', 'offer', 'faq', 'writing', 'cta'].forEach((id) => {
    const s = document.getElementById(id);
    if (s) spy.observe(s);
  });
}

export function initLightbox() {
  const dialog = $('#lightbox');
  const carousel = new Carousel($('#lb-carousel'));
  let opener = null;

  const open = (id, startAt = 0) => {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p) return;
    $('#lb-title').textContent = p.title;
    $('#lb-tag').textContent = [p.tag, p.year].filter(Boolean).join(' · ');
    $('#lb-blurb').textContent = p.blurb;
    $('#lb-roles').replaceChildren(...p.role.map((r) => el('li', { text: r })));
    carousel.setSlides(slideNodes(p.gallery, p.title));
    $('#lb-carousel .carousel__ui').hidden = p.gallery.length < 2;
    dialog.showModal();
    requestAnimationFrame(() => carousel.goTo(startAt));
    // slides have no width until their images arrive, so a start past the first slide waits for them
    if (startAt) Promise.all([...$('#lb-track').querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() => carousel.goTo(startAt));
    $('#lb-track').focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open]');
    if (!trigger) return;
    opener = trigger;
    open(trigger.dataset.open, Number(trigger.dataset.fan || 0));
  });
  $('#lb-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initForm() {
  const form = $('#contact-form');
  const error = $('#form-error');

  // a link with data-service pre-selects the matching chip; delegated because
  // several of those links are rendered after this runs
  const chips = {
    'Social media content': 'Social media content', 'Campaign creative': 'Campaign creative', 'Marketing strategy': 'Marketing strategy',
    'Ads that convert': 'Ads', 'Content pipelines': 'Content pipeline', 'AI films': 'AI film',
  };
  document.addEventListener('click', (e) => {
    const service = e.target.closest('[data-service]')?.dataset.service;
    const radio = service && form.querySelector(`input[value="${chips[service]}"]`);
    if (radio) radio.checked = true;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const fields = {
      name: (data.name || '').trim(),
      email: (data.email || '').trim(),
      message: (data.message || '').trim(),
    };
    const problems = [];
    form.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));
    if (fields.name.length < 2) problems.push(['name', 'your name']);
    if (!EMAIL_RE.test(fields.email)) problems.push(['email', 'a valid email']);
    if (fields.message.length < 10) problems.push(['message', 'a few words about the project']);
    if (problems.length) {
      problems.forEach(([n]) => form.elements[n].setAttribute('aria-invalid', 'true'));
      error.textContent = `Please add ${problems.map((p) => p[1]).join(', ')}.`;
      form.elements[problems[0][0]].focus();
      form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 350, easing: 'ease-in-out' });
      return;
    }
    error.textContent = '';
    const subject = `Project brief: ${data.type} (${fields.name})`;
    const body = `Name: ${fields.name}\nEmail: ${fields.email}\nNeed: ${data.type}\n\n${fields.message}`;
    showSent(form.closest('.path'), { title: 'Your brief is ready to send.', subject, body });
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;

// Hero lead magnet: one field (Instagram handle), handed to the visitor's mail app.
export function initAuditForm() {
  const form = $('#audit-form');
  const msg = $('#audit-msg');
  if (!form) return;
  const defaultMsg = msg.innerHTML;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const handle = form.elements.handle.value.trim().replace(/^@/, '');
    if (!HANDLE_RE.test(handle)) {
      form.setAttribute('aria-invalid', 'true');
      msg.classList.add('is-error');
      msg.textContent = 'Type your Instagram handle, letters, numbers, dots or underscores.';
      form.elements.handle.focus();
      form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-in-out' });
      return;
    }
    form.removeAttribute('aria-invalid');
    msg.classList.remove('is-error');
    msg.innerHTML = defaultMsg;
    const subject = `Free feed audit: @${handle}`;
    const body = `Hi, could you look at https://instagram.com/${handle} and send me your 3 fixes?

What I sell:
`;
    showSent(form.closest('.path'), { title: 'Your audit request is ready to send.', subject, body, onEdit: () => form.elements.handle.focus() });
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  form.elements.handle.addEventListener('input', () => {
    if (form.hasAttribute('aria-invalid')) {
      form.removeAttribute('aria-invalid');
      msg.classList.remove('is-error');
      msg.innerHTML = defaultMsg;
    }
  });
}
