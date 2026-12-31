// Rules of the game. No DOM here, so tests can run them.
export const QUESTIONS = 10;
export const LEVELS = 10;
export const AL_DENTE_SECONDS = 10;

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const inQuiz = (pastas) => pastas.filter((p) => p.inQuiz);

// Levels 1 (famous) to 10 (obscure): ten bands of about equal size, by score. Equal scores share a level.
export function withLevels(pastas) {
  const pool = inQuiz(pastas);
  return pool.map((p) => ({ ...p, level: 1 + Math.floor((LEVELS * pool.filter((o) => o.score > p.score).length) / pool.length) }));
}

// Picks an unused pasta of the wanted level, or of the nearest level that still has one.
export function pickPasta(playable, used, level, rng = Math.random) {
  const left = playable.filter((p) => !used.has(p.id));
  if (!left.length) return null;
  const gap = Math.min(...left.map((p) => Math.abs(p.level - level)));
  return shuffle(left.filter((p) => Math.abs(p.level - level) === gap), rng)[0];
}

// Points for a right answer: 3 to 6 by level while al dente, one less once overcooked.
const POINTS = [3, 4, 4, 5, 5, 5, 6, 6, 6, 6]; // levels 1 to 10
export const worth = (level, seconds = 0) => POINTS[level - 1] - (seconds < AL_DENTE_SECONDS ? 0 : 1);

// How alike two names are, 0 to 1: the share of letter pairs that they have in common.
const pairs = (name) => {
  const s = name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  return new Set([...s].slice(1).map((c, i) => s[i] + c));
};
export function nameLikeness(a, b) {
  const [x, y] = [pairs(a), pairs(b)];
  return (2 * [...x].filter((k) => y.has(k)).length) / (x.size + y.size);
}

const comparedWith = (p) => (p.en ? [p.en.confusedWith].flat().map((c) => c.id) : []);
const oftenConfused = (a, b) => comparedWith(a).includes(b.id) || comparedWith(b).includes(a.id);

// Three wrong names, easier or harder to rule out depending on the level. All of them are sorted by how easily they are
// confused with the right one (similar name, same family, compared on its page). Level 1 draws from the least alike half,
// level 10 from the five most alike.
// Never a shape that the pictures cannot tell from the right one.
export function pickOptions(pasta, pool, rng = Math.random) {
  const easy = (1 - (pasta.level - 1) / (LEVELS - 1)) ** 2.5; // 1 at level 1, 0 at level 10, falling fast
  const alike = (p) => 1.8 * nameLikeness(p.name, pasta.name) + (p.family === pasta.family ? 0.35 : 0) + (p.category === pasta.category ? 0.15 : 0) + (oftenConfused(p, pasta) ? 1 : 0);
  const others = pool.filter((p) => p.id !== pasta.id && !pasta.looksLike.includes(p.id)).map((p) => [alike(p), p]).sort((a, b) => b[0] - a[0]).map(([, p]) => p);
  const from = Math.round(easy * others.length * 0.5);
  const near = others.slice(from, from + 5 + Math.round(easy * others.length * 0.3));
  // From level 3 on, a shape that people mix up with this one is always among the answers.
  const twin = pasta.level >= 3 ? shuffle(others.filter((p) => oftenConfused(p, pasta)), rng).slice(0, 1) : [];
  const wrong = [...twin, ...shuffle(near.filter((p) => !twin.includes(p)), rng)].slice(0, 3);
  return shuffle([pasta, ...wrong], rng).map((p) => p.name);
}

export class Game {
  constructor(pastas, isPlayable, names, rng = Math.random) {
    this.pool = withLevels(pastas);
    this.playable = this.pool.filter(isPlayable);
    this.rng = rng;
    this.players = names.map((name) => ({ name, points: 0, level: 1 }));
    // Every player gets the same number of turns.
    this.total = Math.floor(Math.min(QUESTIONS, this.playable.length) / names.length) * names.length;
    // Everyone climbs their own levels, so an early turn is not worth less than a late one. With fewer turns the steps are bigger.
    this.step = Math.min(3, Math.max(1, Math.round((LEVELS - 1) / Math.max(1, this.total / names.length - 1))));
    this.possible = 0;
    this.index = 0;
    this.used = new Set();
  }

  get player() { return this.players[this.index % this.players.length]; }
  get over() { return this.index >= this.total; }

  ask() {
    const pasta = pickPasta(this.playable, this.used, this.player.level, this.rng);
    this.used.add(pasta.id);
    this.question = { pasta, options: pickOptions(pasta, this.pool, this.rng), answered: false };
    return this.question;
  }

  // A right answer raises the level of the player's next question. A wrong one leaves it.
  answer(name, seconds) {
    const q = this.question;
    if (q.answered) return null;
    q.answered = true;
    const right = name === q.pasta.name;
    const points = right ? worth(q.pasta.level, seconds) : 0;
    this.possible += worth(q.pasta.level);
    this.player.points += points;
    if (right) this.player.level = Math.min(LEVELS, this.player.level + this.step);
    return { right, points, overcooked: seconds >= AL_DENTE_SECONDS };
  }

  next() { this.index += 1; }

  ranking() { return [...this.players].sort((a, b) => b.points - a.points); }
}
