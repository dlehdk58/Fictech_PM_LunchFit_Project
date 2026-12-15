import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { JsonStore } from './store/jsonStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT ?? 4000);
const DB_FILE = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.resolve(__dirname, '../data/db.json');

const store = new JsonStore(DB_FILE);
const app = createApp({ store, serveClient: process.env.SERVE_CLIENT === 'true' });

app.listen(PORT, () => {
  console.log(`[LunchFit] API 서버 실행 중 → http://localhost:${PORT}`);
  console.log(`[LunchFit] 데이터 파일 → ${DB_FILE}`);
});
