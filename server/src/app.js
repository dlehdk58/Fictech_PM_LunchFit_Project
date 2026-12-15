import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { errorHandler } from './http.js';
import { usersRouter } from './routes/users.js';
import { recommendationsRouter } from './routes/recommendations.js';
import { restaurantsRouter } from './routes/restaurants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * @param {object} deps
 * @param {import('./store/jsonStore.js').JsonStore} deps.store
 * @param {boolean} [deps.serveClient]  client/dist 를 정적 파일로 함께 제공
 */
export function createApp({ store, serveClient = false }) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  const api = express.Router();
  api.use(restaurantsRouter());
  api.use(usersRouter(store));
  api.use(recommendationsRouter(store));
  // 결제 기능을 붙일 때: api.use(paymentsRouter(store)) — README 참고
  app.use('/api', api);
  app.use('/api', (_req, res) => res.status(404).json({ error: '존재하지 않는 API 입니다.' }));

  if (serveClient) {
    const dist = path.resolve(__dirname, '../../client/dist');
    if (fs.existsSync(dist)) {
      app.use(express.static(dist));
      app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
    }
  }

  app.use(errorHandler);
  return app;
}
