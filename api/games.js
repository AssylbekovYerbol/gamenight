import { route } from './_lib/games.js';

// Vercel serverless function. vercel.json rewrites /api/games/:id -> /api/games?id=:id
export default function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const { status, body } = route(url.pathname, url.searchParams);
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.status(status).json(body);
}
