/**
 * Games API logic (shared by the Vercel function and the Vite dev middleware).
 *
 * Game model:
 * { id, title, designer, year, minPlayers, maxPlayers, playTime (min), complexity (1-5),
 *   category, mechanic, rating (0-10), price (USD), description }
 *
 * Endpoints (all GET):
 *   /api/games            -> { data, total, page, pageSize, totalPages }
 *   /api/games/:id        -> Game | 404
 *   /api/games/stats      -> catalog aggregates
 * Query params for the list:
 *   q, category, mechanic, players, maxTime, maxComplexity, minRating,
 *   sort (title|rating|year|playTime|complexity|price), order (asc|desc),
 *   page, pageSize (1..120), ids (comma separated list of ids)
 */

export const CATEGORIES = ['Strategy', 'Party', 'Cooperative', 'Family', 'Card', 'Deduction', 'Economic', 'Fantasy'];
export const MECHANICS = [
  'Worker Placement', 'Deck Building', 'Dice Rolling', 'Area Control',
  'Drafting', 'Set Collection', 'Bluffing', 'Tile Placement',
];
const ADJECTIVES = ['Crimson', 'Silent', 'Golden', 'Hidden', 'Frozen', 'Wandering', 'Iron', 'Lunar', 'Wild', 'Forgotten', 'Scarlet', 'Brave'];
const NOUNS = ['Harbor', 'Citadel', 'Caravan', 'Orchard', 'Expedition', 'Archive', 'Rebellion', 'Garden', 'Frontier', 'Tavern'];
const DESIGNERS = ['Mara Lindqvist', 'Tomás Reyes', 'Aiko Tanabe', 'Jonas Weber', 'Priya Nair', 'Elena Petrova', 'Samuel Okafor', 'Lucía Moretti', 'Henrik Dahl', 'Zhao Lin'];
const PLAY_TIMES = [15, 20, 30, 45, 60, 90, 120, 150, 180];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGames() {
  const rand = mulberry32(2026);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const games = [];
  for (let i = 0; i < 120; i++) {
    const category = CATEGORIES[(i * 5 + Math.floor(rand() * 3)) % CATEGORIES.length];
    const mechanic = pick(MECHANICS);
    const minPlayers = 1 + Math.floor(rand() * 3);
    const maxPlayers = Math.min(8, minPlayers + 1 + Math.floor(rand() * 5));
    const heavy = category === 'Strategy' || category === 'Economic';
    const complexity = Math.max(1, Math.min(5, Math.round((heavy ? 3.4 : 2) + (rand() - 0.5) * 3)));
    const playTime = PLAY_TIMES[Math.min(PLAY_TIMES.length - 1, Math.floor(complexity * 1.3 + rand() * 3))];
    const title = `${ADJECTIVES[(i * 7) % ADJECTIVES.length]} ${NOUNS[Math.floor(i / ADJECTIVES.length)]}`;
    games.push({
      id: i + 1,
      title,
      designer: pick(DESIGNERS),
      year: 1995 + Math.floor(rand() * 31),
      minPlayers,
      maxPlayers,
      playTime,
      complexity,
      category,
      mechanic,
      rating: Math.round((5.5 + rand() * 3.7) * 10) / 10,
      price: 12 + Math.floor(rand() * 78),
      description: `${title} is a ${category.toLowerCase()} game for ${minPlayers}–${maxPlayers} players built around ${mechanic.toLowerCase()}. A typical session lasts about ${playTime} minutes and rewards players who plan a few turns ahead.`,
    });
  }
  return games;
}

const GAMES = buildGames();
const SORTABLE = ['title', 'rating', 'year', 'playTime', 'complexity', 'price'];
const num = (sp, key) => {
  const v = Number(sp.get(key));
  return sp.get(key) && Number.isFinite(v) ? v : null;
};

export function queryGames(sp) {
  let list = GAMES;

  const ids = sp.get('ids');
  if (ids !== null) {
    const set = new Set(ids.split(',').map(Number));
    list = list.filter((g) => set.has(g.id));
  }
  const q = (sp.get('q') || '').trim().toLowerCase();
  if (q) list = list.filter((g) => [g.title, g.designer, g.category, g.mechanic].some((v) => v.toLowerCase().includes(q)));

  const category = sp.get('category');
  if (category) list = list.filter((g) => g.category === category);
  const mechanic = sp.get('mechanic');
  if (mechanic) list = list.filter((g) => g.mechanic === mechanic);
  const players = num(sp, 'players');
  if (players) list = list.filter((g) => g.minPlayers <= players && players <= g.maxPlayers);
  const maxTime = num(sp, 'maxTime');
  if (maxTime) list = list.filter((g) => g.playTime <= maxTime);
  const maxComplexity = num(sp, 'maxComplexity');
  if (maxComplexity) list = list.filter((g) => g.complexity <= maxComplexity);
  const minRating = num(sp, 'minRating');
  if (minRating) list = list.filter((g) => g.rating >= minRating);

  const sort = SORTABLE.includes(sp.get('sort')) ? sp.get('sort') : 'rating';
  const dir = sp.get('order') === 'asc' ? 1 : -1;
  list = [...list].sort((a, b) => {
    const x = a[sort], y = b[sort];
    const r = typeof x === 'string' ? x.localeCompare(y) : x - y;
    return (r || a.id - b.id) * dir;
  });

  const pageSize = Math.min(120, Math.max(1, Math.floor(num(sp, 'pageSize')) || 12));
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(totalPages, Math.max(1, Math.floor(num(sp, 'page')) || 1));
  return { data: list.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize, totalPages };
}

export function catalogStats() {
  const byCategory = CATEGORIES.map((category) => {
    const items = GAMES.filter((g) => g.category === category);
    return {
      category,
      count: items.length,
      avgRating: Math.round((items.reduce((s, g) => s + g.rating, 0) / items.length) * 10) / 10,
    };
  });
  const byComplexity = [1, 2, 3, 4, 5].map((c) => ({ complexity: c, count: GAMES.filter((g) => g.complexity === c).length }));
  return {
    total: GAMES.length,
    avgRating: Math.round((GAMES.reduce((s, g) => s + g.rating, 0) / GAMES.length) * 10) / 10,
    byCategory,
    byComplexity,
  };
}

export function route(pathname, sp) {
  const m = pathname.match(/\/games\/?([^/?]*)$/);
  const segment = m ? m[1] : '';
  if (segment === 'stats') return { status: 200, body: catalogStats() };
  const id = segment || sp.get('id');
  if (id) {
    const game = GAMES.find((g) => String(g.id) === String(id));
    return game ? { status: 200, body: game } : { status: 404, body: { error: `Game "${id}" does not exist.` } };
  }
  return { status: 200, body: queryGames(sp) };
}
