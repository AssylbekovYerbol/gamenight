import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { route } from './api/_lib/games.js';

// In development the same handler logic that Vercel runs in production
// (api/games.js) is mounted as a middleware, so `npm run dev` needs no extra server.
const devApi = () => ({
  name: 'dev-games-api',
  configureServer(server) {
    server.middlewares.use('/api/games', (req, res) => {
      const url = new URL(req.originalUrl || req.url, 'http://localhost');
      const { status, body } = route(url.pathname, url.searchParams);
      setTimeout(() => {
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(body));
      }, 250); // simulated latency, makes loading states visible
    });
  },
});

export default defineConfig({ plugins: [react(), devApi()] });
