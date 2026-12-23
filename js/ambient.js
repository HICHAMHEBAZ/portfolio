// Ambient scenery: mounts each section's backdrop (art in js/ambient-art.js)
// and lets it move only while it is on screen (css/motion.css).
import { AMBIENT } from './ambient-art.js';

export function mountAmbient(root = document) {
  root.querySelectorAll('[data-amb]').forEach((slot) => {
    const build = AMBIENT[slot.dataset.amb];
    if (!build) {
      console.warn(`Unknown ambient layer "${slot.dataset.amb}"`);
      return;
    }
    slot.innerHTML = build();
  });
}

export function liveWhileVisible(root = document) {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    target.classList.toggle('is-live', isIntersecting);
    if (isIntersecting) target.classList.add('was-seen'); // one-time arrivals, such as the convoy
  }));
  root.querySelectorAll('.amb, .seam, .road, .cta__ridges').forEach((n) => io.observe(n));
}
