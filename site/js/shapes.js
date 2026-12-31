import { load, esc, picture, CATEGORIES } from './data.js';

const $ = (id) => document.getElementById(id);
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const pastas = await load('pastas.json');
const names = pastas.reduce((n, p) => n + 1 + p.aliases.length, 0);
const index = pastas.map((p) => plain([p.name, p.en?.meaning ?? '', ...p.aliases.map((a) => a.name)].join('|')));
let category = 'all';

$('count').textContent = `${pastas.length} shapes that go by ${names.toLocaleString('en')} names.`;
$('filters').innerHTML = Object.entries({ all: 'All', ...CATEGORIES }).map(([id, label]) => `<button data-id="${id}" aria-pressed="${id === 'all'}">${label}</button>`).join('');

function show() {
  const q = plain($('search').value.trim());
  const found = pastas.filter((p, i) => (category === 'all' || p.category === category) && index[i].includes(q));
  $('cards').innerHTML = found.map((p) => {
    // When the match is an alias, say which one.
    const alias = q && !plain(p.name).includes(q) && p.aliases.find((a) => plain(a.name).includes(q));
    return `<a href="shape.html?id=${p.id}"><div class="stage">${picture(p).replace('<img ', '<img loading="lazy" ')}</div><strong>${esc(p.name)}</strong><span>${esc(alias ? `also ${alias.name}` : p.en?.meaning ?? CATEGORIES[p.category])}</span></a>`;
  }).join('');
  $('empty').hidden = found.length > 0;
}
$('search').addEventListener('input', show);
$('filters').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  category = b.dataset.id;
  for (const o of $('filters').children) o.setAttribute('aria-pressed', o === b);
  show();
});
show();
