import 'dotenv/config';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const supabaseOrigin = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : '';

// CSP дозволяє React-клієнту звертатися до Supabase Auth і показувати фото зі Storage
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      'connect-src': ["'self'", supabaseOrigin].filter(Boolean),
      'img-src': ["'self'", 'data:', 'blob:', supabaseOrigin].filter(Boolean),
      // локальний запуск працює по http — не примушуємо браузер переходити на https
      'upgrade-insecure-requests': null,
    },
  },
}));
app.use(cors({ origin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',') }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false }));

app.use('/api', routes);
app.use('/api', notFound);

// Production: сервер також роздає зібраний клієнт (client/dist) — один процес, одна адреса
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // усі інші GET-маршрути віддають index.html — маршрутизацію виконує React Router
  app.get('/{*splat}', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT ?? 4000;
app.listen(port, () => {
  console.log(`API запущено: http://localhost:${port}/api`);
  if (existsSync(clientDist)) console.log(`Веб-застосунок: http://localhost:${port}`);
});

export default app;
