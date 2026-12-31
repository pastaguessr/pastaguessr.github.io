import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game, withLevels, pickOptions } from '../site/js/game.js';
import { hasPicture } from '../site/js/data.js';

const pastas = JSON.parse(readFileSync(new URL('../site/data/pastas.json', import.meta.url), 'utf8'));
const all = () => true;

test('levels run from 1 to 10 and none is empty', () => {
  const levels = new Set(withLevels(pastas).map((p) => p.level));
  assert.deepEqual([...levels].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('a question has four different names, one of them right', () => {
  const pool = withLevels(pastas);
  for (const p of pool) {
    const o = pickOptions(p, pool);
    assert.equal(new Set(o).size, 4);
    assert.ok(o.includes(p.name));
    for (const id of p.looksLike) assert.ok(!o.includes(pastas.find((x) => x.id === id).name), p.id);
  }
});

test('right answers climb from level 1 to 10 with the pictures we have', () => {
  const g = new Game(pastas, hasPicture, ['A']);
  const levels = [];
  while (!g.over) { const q = g.ask(); levels.push(q.pasta.level); g.answer(q.pasta.name, 3); g.next(); }
  assert.deepEqual(levels, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(g.players[0].points, 30);
});

test('a wrong answer scores nothing and keeps the level', () => {
  const g = new Game(pastas, all, ['A']);
  const q = g.ask();
  assert.deepEqual(g.answer(q.options.find((o) => o !== q.pasta.name), 1), { right: false, points: 0 });
  assert.equal(g.level, 1);
  assert.equal(g.answer(q.pasta.name, 1), null);
});

test('an overcooked right answer is worth 1', () => {
  const g = new Game(pastas, all, ['A']);
  assert.equal(g.answer(g.ask().pasta.name, 10).points, 1);
});

test('1 to 4 players get equal turns and no repeats', () => {
  for (const n of [1, 2, 3, 4]) {
    const g = new Game(pastas, hasPicture, Array(n).fill('x'));
    assert.ok(g.total >= 8 && g.total % n === 0);
    const seen = new Set();
    while (!g.over) { const q = g.ask(); assert.ok(!seen.has(q.pasta.id)); seen.add(q.pasta.id); g.answer(q.pasta.name, 1); g.next(); }
  }
});
