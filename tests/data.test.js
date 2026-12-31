import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { REGIONS, CATEGORIES } from '../site/js/data.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../site/data/${f}`, import.meta.url), 'utf8'));
const pastas = read('pastas.json');
const ids = new Set(pastas.map((p) => p.id));

test('ids are unique and fit a URL', () => {
  assert.equal(ids.size, pastas.length);
  for (const p of pastas) assert.match(p.id, /^[a-z]+(-[a-z]+)*$/);
});

test('no name belongs to two shapes, so a quiz never has two right answers', () => {
  const seen = new Map();
  for (const p of pastas) for (const n of [p.name, ...p.aliases.map((a) => a.name)]) {
    assert.ok(!seen.has(n), `${n}: ${seen.get(n)} and ${p.id}`);
    seen.set(n, p.id);
  }
});

test('fields hold known values', () => {
  for (const p of pastas) {
    assert.ok(Number.isInteger(p.score) && p.score >= 1 && p.score <= 100, p.id);
    assert.ok(p.category in CATEGORIES, p.id);
    assert.ok(p.region === null || p.region in REGIONS, p.id);
    for (const a of p.aliases) {
      assert.ok(a.region === null || a.region in REGIONS, a.name);
      assert.ok(['synonym', 'relative'].includes(a.kind), a.name);
    }
    for (const id of p.looksLike) assert.ok(pastas.find((o) => o.id === id)?.looksLike.includes(p.id), `${p.id} and ${id}`);
    if (p.en) for (const c of [p.en.confusedWith].flat()) assert.ok(ids.has(c.id) && c.id !== p.id, p.id);
    if (p.image) assert.ok(existsSync(new URL(`../site/images/${p.image}`, import.meta.url)), `${p.id}: missing ${p.image}`);
  }
});

test('the map has every region', () => {
  assert.deepEqual(Object.keys(read('italy.json')).sort(), Object.keys(REGIONS).sort());
});
