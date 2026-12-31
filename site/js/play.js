import { load, esc, picture, hasPicture } from './data.js';
import { Game, AL_DENTE_SECONDS } from './game.js';

const root = document.getElementById('game');
const pastas = await load('pastas.json').catch(() => null);
let names = ['', ''];
let solo = false;
let game;
let clock;

const POT = '<svg class="pot" viewBox="0 0 320 240" aria-hidden="true" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M116 74q-14-16 0-32t0-32M160 74q-14-16 0-32t0-32M204 74q-14-16 0-32t0-32M70 104H250V206Q250 226 230 226H90Q70 226 70 206ZM58 104H262M70 132H44V156H70M250 132H276V156H250"/></svg>';

function screen(blue, status, body) {
  clearInterval(clock);
  root.className = blue ? 'game is-blue' : 'game';
  root.innerHTML = `<header class="wrap bar"><a class="link" href="./">Quit</a><span>${status}</span></header><main class="wrap">${body}</main>`;
  const heading = root.querySelector('h1');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  scrollTo(0, 0);
}
const on = (selector, run) => root.querySelector(selector)?.addEventListener('click', run);
const count = () => `${game.index + 1} of ${game.total}`;
const status = () => (solo ? count() : `${esc(game.player.name)}, ${count()}`);
const point = (n) => `${n} point${n === 1 ? '' : 's'}`;

function setup() {
  screen(true, '1 to 4 players', `<h1>Who’s playing?</h1>
    <button class="btn big" id="solo">Just me</button>
    <h2>Or pass the phone around</h2><p>The Italian doesn’t play. The Italian judges.</p>
    ${names.map((n, i) => `<label>Player ${i + 1}<input maxlength="12" autocomplete="off" value="${esc(n)}"></label>`).join('')}
    <div class="options">
      <button class="btn ghost" id="add" ${names.length > 3 ? 'hidden' : ''} style="background: none; color: #fff; border-color: #fff">Add a player</button>
      <button class="btn ghost" id="drop" ${names.length < 3 ? 'hidden' : ''} style="background: none; color: #fff; border-color: #fff">Remove a player</button>
    </div>
    <button class="btn big push" id="start">Boil the water</button>`);
  const read = () => { names = [...root.querySelectorAll('input')].map((i) => i.value); };
  on('#add', () => { read(); names.push(''); setup(); });
  on('#drop', () => { read(); names.pop(); setup(); });
  on('#start', () => { read(); solo = false; start(); });
  on('#solo', () => { read(); solo = true; start(); });
}

function start() {
  game = new Game(pastas, hasPicture, solo ? ['You'] : names.map((n, i) => n.trim() || `Player ${i + 1}`));
  pass();
}

function pass() {
  screen(true, count(), `<h1>${solo ? 'The water is boiling' : `Pass the phone to ${esc(game.player.name)}`}</h1>${POT}
    <p>You have ${AL_DENTE_SECONDS} seconds before the pasta overcooks. Al dente is worth 3 points, overcooked only 1.</p>
    <button class="btn big" id="go">Drop the pasta</button>`);
  on('#go', ask);
}

function ask() {
  const q = game.ask();
  let t0 = performance.now();
  const seconds = () => (performance.now() - t0) / 1000;
  screen(false, status(), `<div class="cook"><i style="width: 0"></i></div>
    <div class="cook-row"><span id="state">Al dente</span><span>Level ${q.pasta.level} of 10</span><span id="worth">3 points</span></div>
    <div class="stage question">${picture(q.pasta, 'The pasta to name')}</div>
    <h1 class="ask">What’s this pasta called?</h1>
    <div class="options">${q.options.map((o) => `<button>${esc(o)}</button>`).join('')}</div>`);
  root.querySelectorAll('.options button').forEach((b, i) => b.addEventListener('click', () => tell(q, q.options[i], game.answer(q.options[i], seconds()))));
  // On a slow connection the ten seconds start when the picture is there.
  root.querySelector('.question img')?.decode().catch(() => {}).then(() => { t0 = performance.now(); });
  clock = setInterval(() => {
    const s = seconds();
    root.querySelector('.cook i').style.width = `${Math.min(100, (s / AL_DENTE_SECONDS) * 100)}%`;
    if (s < AL_DENTE_SECONDS) return;
    clearInterval(clock);
    root.querySelector('.cook').classList.add('over');
    root.querySelector('#state').textContent = 'Overcooked';
    root.querySelector('#worth').textContent = '1 point';
  }, 250);
}

function tell(q, chosen, { right, points }) {
  const { pasta } = q;
  const verdict = !right ? `${solo ? 'Somewhere an' : 'Your'} Italian just winced.` : points === 3 ? 'Perfect, al dente! +3' : 'Right, but overcooked. +1';
  const mark = (o) => (o === pasta.name ? ['right', 'Correct'] : o === chosen ? ['wrong', 'Your answer'] : ['', '']);
  const last = game.index + 1 >= game.total;
  screen(false, status(), `<div class="stage question small">${picture(pasta, pasta.name)}</div>
    <h1 class="ask">${verdict}</h1>
    <div class="options">${q.options.map((o) => { const [c, t] = mark(o); return `<button disabled class="${c}">${esc(o)}${t ? `<small>${t}</small>` : ''}</button>`; }).join('')}</div>
    <p>${pasta.en ? esc(pasta.en.why) : `These are ${esc(pasta.name)}.`} <a href="shape?id=${pasta.id}" target="_blank" rel="noopener">See all its names</a></p>
    ${pasta.en ? `<div class="ask-box"><strong>Ask ${solo ? 'an' : 'your'} Italian</strong><br>${esc(pasta.en.ask)}</div>` : ''}
    <button class="btn blue big push" id="next">${!last ? 'Next' : solo ? 'See your score' : 'See who won'}</button>`);
  on('#next', () => { game.next(); if (game.over) end(); else if (solo) ask(); else pass(); });
}

function end() {
  const rank = game.ranking();
  const best = rank[0].points;
  const top = rank.filter((p) => p.points === best);
  const share = best / (game.total * 3);
  const title = solo ? `${point(best)} out of ${game.total * 3}` : top.length > 1 ? 'It’s a draw. Ask the Italian.' : `${esc(top[0].name)} may enter the kitchen`;
  const result = solo
    ? `<p>${share >= 0.8 ? 'You may enter the kitchen.' : share >= 0.4 ? 'You may stir the pot. Under supervision.' : 'You’re on washing-up duty.'}</p>${POT}`
    : `<ol class="rank">${rank.map((p) => `<li class="${p.points === best ? 'first' : ''}"><span><strong>${esc(p.name)}</strong>${p.points === best ? 'Trusted with the pot' : 'On washing-up duty'}</span><span class="pts">${p.points}</span></li>`).join('')}</ol>`;
  screen(true, 'Final score', `<h1>${title}</h1>
    ${result}
    <button class="btn big push" id="again">${solo ? 'Play again' : 'Demand a rematch'}</button>
    <a class="link" style="text-align: center" href="shapes">Study the shapes first</a>`);
  on('#again', start);
}

// play?solo, linked from the home page, skips the players screen.
solo = new URLSearchParams(location.search).has('solo');
if (pastas && solo) start();
else if (pastas) setup();
else screen(true, '', '<h1>The kitchen is closed</h1><p>The pasta list did not load. Check your connection and reload the page.</p>');
