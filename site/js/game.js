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

// Three wrong names: same family first, then same category, then anything.
// Never a shape that a picture without a scale cannot tell from the right one.
export function pickOptions(pasta, pool, rng = Math.random) {
  const others = shuffle(pool.filter((p) => p.id !== pasta.id && !pasta.looksLike.includes(p.id)), rng);
  const rank = (p) => (p.family === pasta.family ? 0 : p.category === pasta.category ? 1 : 2);
  const wrong = others.sort((a, b) => rank(a) - rank(b)).slice(0, 3);
  return shuffle([pasta, ...wrong], rng).map((p) => p.name);
}

export class Game {
  constructor(pastas, isPlayable, names, rng = Math.random) {
    this.pool = withLevels(pastas);
    this.playable = this.pool.filter(isPlayable);
    this.rng = rng;
    this.players = names.map((name) => ({ name, points: 0 }));
    // Every player gets the same number of turns.
    this.total = Math.floor(Math.min(QUESTIONS, this.playable.length) / names.length) * names.length;
    this.index = 0;
    this.level = 1;
    this.used = new Set();
  }

  get player() { return this.players[this.index % this.players.length]; }
  get over() { return this.index >= this.total; }

  ask() {
    const pasta = pickPasta(this.playable, this.used, this.level, this.rng);
    this.used.add(pasta.id);
    this.question = { pasta, options: pickOptions(pasta, this.pool, this.rng), answered: false };
    return this.question;
  }

  // A right answer raises the level of the next question. A wrong one leaves it.
  answer(name, seconds) {
    const q = this.question;
    if (q.answered) return null;
    q.answered = true;
    const right = name === q.pasta.name;
    const points = !right ? 0 : seconds < AL_DENTE_SECONDS ? 3 : 1;
    this.player.points += points;
    if (right) this.level = Math.min(LEVELS, this.level + 1);
    return { right, points };
  }

  next() { this.index += 1; }

  ranking() { return [...this.players].sort((a, b) => b.points - a.points); }
}
