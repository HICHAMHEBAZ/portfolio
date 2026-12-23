# Hicham Hebaz, portfolio

Marketing strategy, social media design and short AI films. A static site: HTML, CSS and ES modules, with no build step.

## Run it
Serve this folder with any static server and open the page. To jump inside the videos, the server must support byte ranges.

## Where things are
- `js/data.js`: brands, case studies, services, FAQ, contact details
- `js/films-data.js`, `js/harness-data.js`, `js/tabaqat-data.js`: the AI films, ads harness and Tabaqat sections
- `css/tokens.css`: colours and type; each section picks its palette with `data-grade`
- `css/motion.css`: the moving scenery. It runs only on screen and stops when the visitor asks for less motion
- `scripts/make-sizes.py`: makes the small photo copies in `assets/img/w480/`. Run it after adding or changing a photo
- `scripts/bake.mjs`: writes the page text into `index.html` so it reads without JavaScript. Run `node scripts/bake.mjs` after editing the data files.

## Hosting
Cloudflare Pages publishes every push to `main` at https://myhichamhebaz.pages.dev.
- `functions/assets/video/[[path]].js`: sends videos in parts, so jumping to a moment works
- `_routes.json`: runs that function for videos only
- `_headers`: lets browsers keep photos for a week. When you replace a photo or video, give it a new file name so visitors see it at once
