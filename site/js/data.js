export const REGIONS = {
  abruzzo: 'Abruzzo', aostavalley: 'Aosta Valley', apulia: 'Puglia', basilicata: 'Basilicata', calabria: 'Calabria',
  campania: 'Campania', emilia: 'Emilia-Romagna', friuli: 'Friuli-Venezia Giulia', lazio: 'Lazio', liguria: 'Liguria',
  lombardy: 'Lombardy', marche: 'Marche', molise: 'Molise', piedmont: 'Piedmont', sardinia: 'Sardinia', sicily: 'Sicily',
  trentino: 'Trentino-Alto Adige', tuscany: 'Tuscany', umbria: 'Umbria', veneto: 'Veneto'
};

export const CATEGORIES = { short: 'Short', long: 'Long', filled: 'Filled', soup: 'For soup', gnocchi: 'Gnocchi', sheet: 'Sheets' };

// The deploy adds ?v=<version> to every script, so data and pictures get it too and no browser keeps an old one.
const version = new URL(import.meta.url).search;

export async function load(file) {
  const res = await fetch(new URL(`../data/${file}${version}`, import.meta.url));
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return res.json();
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const hasPicture = (p) => Boolean(p.image);

// alt stays generic in the quiz, so that it does not give the answer away.
export function picture(p, alt = '') {
  if (p.image) return `<img class="photo" src="images/${esc(p.image)}${version}" width="720" height="720" decoding="async" alt="${esc(alt)}">`;
  return '<div class="nophoto">Picture to come</div>';
}
