# Hicham Hebaz, portfolio

Marketing strategy, social media design and short AI films. A static site: HTML, CSS and ES modules, with no build step.

## Run it
Serve this folder with any static server and open the page. To jump inside the videos, the server must support byte ranges.

## Where things are
- `js/data.js`: brands, case studies, services, FAQ, contact details
- `js/films-data.js`, `js/harness-data.js`, `js/tabaqat-data.js`: the AI films, ads harness and Tabaqat sections
- `css/tokens.css`: colours and type; each section picks its palette with `data-grade`
- `scripts/bake.mjs`: writes the page text into `index.html` so it reads without JavaScript. Run `node scripts/bake.mjs` after editing the data files.
