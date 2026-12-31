import { load, esc, picture, REGIONS, CATEGORIES } from './data.js';

const main = document.getElementById('shape');
const [pastas, italy] = await Promise.all([load('pastas.json'), load('italy.json')]);
const p = pastas.find((x) => x.id === new URLSearchParams(location.search).get('id'));

if (p) { render(); track(); }
else main.innerHTML = '<h1 class="big-title">That’s not a pasta we know</h1><p><a href="shapes">See all the shapes</a></p>';

// Counts the visit once the name is known, with where it was opened from: the catalogue, the quiz or another shape.
function track() {
  const from = document.referrer.startsWith(location.origin) ? new URL(document.referrer).pathname.replace(/\.html$/, '') : null;
  const referrer = { '/shapes': 'catalogue', '/play': 'quiz', '/shape': 'another shape' }[from] ?? (from ? 'site' : document.referrer);
  const send = () => window.goatcounter?.count?.({ path: `/shape?id=${p.id}`, title: p.name, referrer });
  if (window.goatcounter?.count) send();
  else document.querySelector('script[data-goatcounter]')?.addEventListener('load', send);
}

function render() {
  document.title = `${p.name}: Che pasta è?`;
  const byRegion = new Map();
  for (const a of p.aliases) if (a.region) byRegion.set(a.region, [...(byRegion.get(a.region) ?? []), a.name]);
  const regions = [...byRegion].sort(([a, x], [b, y]) => (b === p.region) - (a === p.region) || y.length - x.length || a.localeCompare(b));
  const loose = (kind) => p.aliases.filter((a) => !a.region && a.kind === kind).map((a) => a.name);
  const away = regions.map(([id]) => id).filter((id) => id !== p.region);
  // One shape to compare with, or a list of them.
  const others = p.en ? [p.en.confusedWith].flat().map((c) => ({ ...c, pasta: pastas.find((x) => x.id === c.id) })) : [];
  const label = `Map of Italy.${p.region ? ` Home region: ${REGIONS[p.region]}.` : ''}${away.length ? ` Other names in: ${away.map((r) => REGIONS[r]).join(', ')}.` : ''}`;
  const list = (title, items) => (items.length ? `<div><h3>${title}</h3><p>${items.map(esc).join(', ')}</p></div>` : '');

  main.innerHTML = `
  <section class="split">
    <div class="stack" style="--gap: 8px"><div class="stage hero-stage">${picture(p, p.cutEnd ? `${p.name}, with the cut end in a circle` : p.name)}</div>${p.cutEnd ? '<p class="fine">In the circle: the cut end, not to scale.</p>' : ''}</div>
    <div class="stack">
      <h1 class="shape-name">${esc(p.name)}</h1>
      ${p.en ? `<p style="font-size: 22px">${esc(p.en.meaning)}.<br>Say it <strong>${esc(p.en.say)}</strong>.</p><div><h3>How to spot them</h3><p>${esc(p.en.spot)}</p></div>` : `<p style="font-size: 22px">${CATEGORIES[p.category]} pasta${p.region ? ` from ${REGIONS[p.region]}` : ''}.</p>`}
    </div>
  </section>
  <section class="split names">
    <div class="stack">
      <svg class="italy" viewBox="0 0 610 793" role="img" aria-label="${esc(label)}">${Object.entries(italy).map(([id, d]) => `<path data-id="${id}" class="${id === p.region ? 'home' : away.includes(id) ? 'also' : ''}" d="${d}"/>`).join('')}</svg>
      <div class="legend">${p.region ? '<span><i class="dot home"></i>Home region</span>' : ''}${away.length ? '<span><i class="dot"></i>Other local names</span>' : ''}</div>
    </div>
    <div class="stack">
      <h2>${p.aliases.length ? `${p.aliases.length} other name${p.aliases.length > 1 ? 's' : ''}` : 'One name, no arguments'}</h2>
      <p>${p.region ? `Home is ${REGIONS[p.region]}.` : 'No single region claims this one.'}${p.aliases.length ? ' These are the local names and close relatives we have found.' : ''}</p>
      <div id="regions">${regions.map(([id, n]) => `<button class="region" data-id="${id}" aria-pressed="false"><b><i class="dot ${id === p.region ? 'home' : ''}"></i>${REGIONS[id]}</b><span>${n.map(esc).join(', ')}</span></button>`).join('')}</div>
      ${list('Also called', loose('synonym'))}${list('Close relatives', loose('relative'))}
    </div>
  </section>
  ${p.en ? `<section class="split">
    <div class="stack"><h2>Don’t confuse them with ${others.map((c) => esc(c.pasta.name.toLowerCase())).join(' or ')}</h2><div class="pair">
      <div>${picture(p)}<strong>${esc(p.name)}</strong><br>${esc(others[0].self)}</div>
      ${others.map((c) => `<a href="shape?id=${c.id}" style="text-decoration: none">${picture(c.pasta)}<strong>${esc(c.pasta.name)}</strong><br>${esc(c.other)}</a>`).join('')}</div></div>
    <div class="stack argue"><h2>Start an argument</h2><p>${esc(p.en.argue)}</p></div>
  </section>` : ''}
  <p class="fine">Regional map adapted from <a href="https://www.npmjs.com/package/@svg-maps/italy">@svg-maps/italy</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>`;

  const map = main.querySelector('.italy');
  document.getElementById('regions').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    for (const o of main.querySelectorAll('.region')) o.setAttribute('aria-pressed', on && o === b);
    map.classList.toggle('focus', on);
    for (const r of map.children) r.classList.toggle('on', on && r.dataset.id === b.dataset.id);
  });
}
