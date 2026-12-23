import { renderAll, oklaImages, $ } from './render.js';
import { mountElements } from './elements.js';
import { mountSeams } from './seams.js';
import { mountAmbient, liveWhileVisible } from './ambient.js';
import { SwipeDeck } from './carousel.js';
import { initNav, initLightbox, initForm, initAuditForm } from './ui.js';
import { initMotion } from './motion.js';
import { mountFilms } from './films.js';
import { mountHarness } from './harness.js';
import { mountTabaqat } from './tabaqat.js';

let heroApi = null;
// proxy so motion can talk to the 3D scene before it has finished loading
const hero = {
  nod: () => heroApi?.nod(),
};

function boot() {
  renderAll();
  // each showcase fills its own host; one failing must not take the page down
  [mountFilms, mountHarness, mountTabaqat].forEach((mount) => {
    try { mount(); } catch (err) { console.error(err); }
  });
  mountElements();
  mountSeams();
  mountAmbient();
  liveWhileVisible();
  new SwipeDeck($('#okla-deck'), oklaImages());
  initNav();
  initLightbox();
  initForm();
  initAuditForm();
  initMotion({ hero });
  scheduleHero();
}

function scheduleHero() {
  if (navigator.connection?.saveData) return;
  // three.js streams in after the page is already usable
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadHero, { once: true });
  else loadHero();
}

async function loadHero() {
  const container = $('#hero-canvas');
  try {
    const { initHeroScene } = await import('./scene/hero-scene.js');
    heroApi = await initHeroScene(container, { mascotUrl: 'assets/img/mascot-cutout.webp' });
    if (heroApi) {
      container.classList.add('is-live');
      container.closest('.hero')?.classList.add('has-3d');
      heroApi.play();
    }
  } catch (err) {
    console.error('3D hero failed, keeping the static mascot:', err);
  }
}

boot();
