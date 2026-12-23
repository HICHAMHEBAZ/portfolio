// Chapter seams: static paper-cut dust that joins one section's colour to the next.
// The artwork lives in js/seam-art.js; this only mounts it.
import { buildSeam, seamSky } from './seam-art.js';

export function mountSeams(root = document) {
  root.querySelectorAll('[data-seam]').forEach((seam) => {
    const key = seam.dataset.seam;
    const sky = seamSky(key);
    if (!sky) {
      console.warn(`Unknown seam "${key}"`);
      return;
    }
    seam.style.setProperty('--sky-a', sky[0]);
    seam.style.setProperty('--sky-b', sky[1]);
    seam.innerHTML = buildSeam(key);
  });
}
