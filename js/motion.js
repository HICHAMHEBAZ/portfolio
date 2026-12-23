// Motion is deliberately small: one shared reveal for section blocks and a glide for
// in-page links. The hero entrance is plain CSS (css/base.css); scenery loops are css/motion.css.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

const BLOCKS = [
  '.chapter-head', '.reel', '.case__media', '.case__story', '.steps', '.services',
  '.faq__list', '.cta__head', '.paths', '.tapes', '.notes__foot',
  '.films__body', '.harness__body', '.tabaqat__body',
].join(', ');

// Only blocks below the fold at start are hidden, and only by script, so the page
// reads in full if this never runs. Returns show(filter) to force blocks visible.
function reveal() {
  if (reduced.matches || !('IntersectionObserver' in window)) return () => {};
  const waiting = new Set([...document.querySelectorAll(BLOCKS)]
    .filter((n) => n.getBoundingClientRect().top > window.innerHeight));

  const settle = (n) => n.classList.remove('reveal-ready', 'is-in');
  const io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting || !waiting.delete(target)) return;
    io.unobserve(target);
    target.classList.add('is-in');
    setTimeout(() => settle(target), 350);
  }), { rootMargin: '0px 0px -8% 0px' });
  waiting.forEach((n) => {
    n.classList.add('reveal-ready');
    io.observe(n);
  });

  const show = (wanted = () => true) => waiting.forEach((n) => {
    if (!wanted(n)) return;
    waiting.delete(n);
    io.unobserve(n);
    settle(n);
  });
  // keyboard users and printers must never meet an invisible block
  document.addEventListener('focusin', (e) => show((n) => n.contains(e.target)));
  window.addEventListener('beforeprint', () => show());
  return show;
}

// in-page links glide instead of jumping, and take the keyboard with them
function anchors(show) {
  const targetOf = (hash) => (hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null);
  // everything inside or above the target is already part of where the visitor is going
  const showUpTo = (target) => show((n) => target.contains(n) || Boolean(n.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING));

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const hash = e.target.closest('a[href^="#"]')?.getAttribute('href');
    const target = hash && targetOf(hash);
    if (!target) return;
    e.preventDefault();
    showUpTo(target);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    // scrollIntoView honours scroll-margin-top, which keeps headings clear of the nav
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', hash);
  });
  const arrive = () => {
    const target = targetOf(window.location.hash);
    if (!target) return;
    showUpTo(target);
    target.scrollIntoView();
  };
  window.addEventListener('hashchange', arrive);
  // a deep link was placed before the page was filled in, so place it again
  arrive();
  if (document.readyState !== 'complete') window.addEventListener('load', arrive, { once: true });
}

export function initMotion({ hero } = {}) {
  anchors(reveal());
  // the figure on the ridge gives a small nod when you reach for a CTA
  document.querySelectorAll('[data-nod]').forEach((b) => b.addEventListener('pointerenter', () => hero?.nod()));
}
