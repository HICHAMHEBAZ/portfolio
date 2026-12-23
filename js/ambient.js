// Ambient scenery: mounts each section's still backdrop (art in js/ambient-art.js).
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
