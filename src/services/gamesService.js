// Client for the Games REST API (see api/_lib/games.js for the contract).
export class ApiError extends Error {
  constructor(message, status, offline = false) {
    super(message);
    this.status = status;
    this.offline = offline;
  }
}

async function request(url, signal) {
  let res;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Could not reach the server. Check your connection.', 0, !navigator.onLine);
  }
  let body = null;
  try { body = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw new ApiError(body?.error || `Request failed (${res.status}).`, res.status, Boolean(body?.offline));
  return body;
}

function toQuery(params) {
  const sp = new URLSearchParams();
  Object.keys(params).sort().forEach((k) => {
    const v = params[k];
    if (v !== '' && v !== null && v !== undefined) sp.set(k, String(v));
  });
  return sp.toString();
}

export const gamesService = {
  /** @returns {Promise<{data:import('./models').Game[],total:number,page:number,pageSize:number,totalPages:number}>} */
  list(params = {}, { signal } = {}) {
    return request(`/api/games?${toQuery(params)}`, signal);
  },
  /** @returns {Promise<import('./models').Game>} */
  getById(id, { signal } = {}) {
    return request(`/api/games/${encodeURIComponent(id)}`, signal);
  },
  /** Fetch several games at once (favorites, lineups). Keeps the order of `ids`. */
  async getByIds(ids, { signal } = {}) {
    if (!ids.length) return [];
    const res = await request(`/api/games?${toQuery({ ids: ids.join(','), pageSize: 120 })}`, signal);
    const byId = new Map(res.data.map((g) => [g.id, g]));
    return ids.map((id) => byId.get(id)).filter(Boolean);
  },
  stats({ signal } = {}) {
    return request('/api/games/stats', signal);
  },
};
