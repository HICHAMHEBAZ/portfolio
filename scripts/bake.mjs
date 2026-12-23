// Copies the text of the data files into index.html for readers without scripts. Run after editing them: node scripts/bake.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { PROJECTS, SERVICES, PROCESS, FAQ, WRITING } from '../js/data.js';
import { LEAD, SHOTS, FILMS } from '../js/films-data.js';
import { COPY } from '../js/harness.js';
import { EPISODES } from '../js/tabaqat-data.js';

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// tag('p.lede', 'text') or tag('ul', [children]): strings are escaped, arrays are markup already built
const tag = (spec, body, attrs = '') => {
  const [name, ...cls] = spec.split('.');
  const inner = Array.isArray(body) ? body.join('') : esc(body);
  return `<${name}${cls.length ? ` class="${cls.join(' ')}"` : ''}${attrs}>${inner}</${name}>`;
};
const pad = (i) => String(i + 1).padStart(2, '0');
const label = (text) => tag('p.films__label', text);
const beat = (name, title, body) => tag(`div.hn-beat.hn-beat--${name}`, [tag('h3.hn-label', title), body]);

const beats = (p) => tag('dl.story-beats', [['The challenge', p.challenge], ['The idea', p.idea], ['My part', p.role.join(', ')]]
  .map(([dt, dd]) => tag('div', [tag('dt', dt), tag('dd', dd)])));

// each block is a list of top-level elements, written one per line
const blocks = {
  credits: PROJECTS.map((p) => tag('span', [esc(p.title), tag('small', p.tag)])),
  work: [
    ...PROJECTS.map((p) => tag('div.frame', [tag('div.frame__meta', [
      tag('div', [tag('h3', p.title), tag('p', `${p.tag} · ${p.gallery.length} ${p.gallery.length > 1 ? 'visuals' : 'visual'}`)]),
      tag('span', p.year),
    ])])),
    tag('div.frame.frame--end', [tag('p', 'Yours could be next.'), tag('a.btn.btn--solid', 'Start a project', ' href="#cta"')]),
  ],
  ...Object.fromEntries(PROJECTS.filter((p) => p.challenge).map((p) => [`case-${p.id}`, [beats(p)]])),
  films: [
    tag('div.lead__head', [
      tag('h3.lead__title', LEAD.title), tag('p.lead__meta', LEAD.meta), label('The brief'), tag('p.lead__text', LEAD.brief),
      label('The shots'), tag('ol', SHOTS.map((s) => tag('li', s.name))),
    ]),
    tag('div.more', [tag('h3.more__title', 'Ten more, same method.'), tag('ul', FILMS.map((f) => tag('li', [tag('strong', f.title), `: ${esc(f.brief)}`])))]),
  ],
  harness: [
    beat('problem', 'The problem', tag('div.hn-problem', [
      ...COPY.problem.map(([who, text]) => tag('div', [tag('h4', who), tag('p', text)])),
      tag('p.hn-problem__both', COPY.both),
    ])),
    beat('idea', 'The idea', tag('div', [
      tag('p.hn-statement', COPY.statement),
      tag('p.hn-idea__body', [esc(COPY.idea[0]), tag('strong', COPY.idea[1]), esc(COPY.idea[2])]),
    ])),
    beat('result', 'The result', tag('div', [tag('h3', COPY.result), tag('p', COPY.reading), tag('p', COPY.caveat)])),
  ],
  tabaqat: EPISODES.map((ep) => tag('div', [tag('h3.tq-title', ep.title), tag('p', ep.layers.map((l) => l.label).join(' · '))])),
  method: PROCESS.map((s, i) => tag('li.step', [tag('span.step__n', pad(i)), tag('h3', s.step), tag('p', s.text)])),
  services: SERVICES.map((s) => tag('li.service', [
    tag('span.service__num', s.num, ' aria-hidden="true"'), tag('h3', s.title), tag('p', s.text),
    tag('details.service__more', [
      tag('summary', 'What you get'), tag('ul', s.deliverables.map((d) => tag('li', d))), tag('p.service__fit', `Good for: ${s.fit}`),
    ], ' open'),
    tag('a.service__cta', 'Ask about this', ' href="#cta"'),
  ])),
  faq: FAQ.map((f) => tag('details.faq__item', [tag('summary', [esc(f.q), '<i aria-hidden="true"></i>']), tag('div.faq__answer', [tag('p', f.a)])])),
  writing: WRITING.map((w, i) => tag('li.tape', [tag('p.tape__topic', `No. ${pad(i)} · ${w.topic}`), tag('h3', w.title), tag('p.tape__hook', w.hook)])),
};

const file = new URL('../index.html', import.meta.url);
let html = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
for (const [name, lines] of Object.entries(blocks)) {
  const marked = new RegExp(`^([ \\t]*)(.*?<!-- bake:${name} -->)[\\s\\S]*?<!-- /bake -->`, 'm');
  if (!marked.test(html)) throw new Error(`index.html has no <!-- bake:${name} --> marker`);
  html = html.replace(marked, (_, indent, open) => `${indent}${open}\n${lines.map((l) => `${indent}  ${l}\n`).join('')}${indent}<!-- /bake -->`);
}
writeFileSync(file, html.replace(/\n/g, '\r\n'));
console.log(`baked ${Object.keys(blocks).length} blocks into index.html`);
