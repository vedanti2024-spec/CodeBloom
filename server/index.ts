import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { initSchema } from './db.ts';
import { seedDatabase } from './data/seedRunner.ts';
import { authRouter } from './routes/auth.ts';
import { learningRouter } from './routes/learning.ts';
import { toolsRouter } from './routes/tools.ts';
import { adminRouter } from './routes/admin.ts';
import { interviewsRouter } from './routes/interviews.ts';
import { attachLiveInterviewWs } from './services/liveInterviewWs.ts';

function getAllowedOrigins(): string[] {
  const raw = [process.env.ALLOWED_ORIGINS, process.env.FRONTEND_URL, process.env.APP_URL]
    .filter(Boolean)
    .join(',');
  const parsed = raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  if (process.env.NODE_ENV !== 'production') {
    if (!parsed.includes('http://localhost:5173')) parsed.push('http://localhost:5173');
    if (!parsed.includes('http://127.0.0.1:5173')) parsed.push('http://127.0.0.1:5173');
  }
  return Array.from(new Set(parsed));
}

export function createApp() {
  initSchema();
  seedDatabase();

  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = getAllowedOrigins();
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const cleanOrigin = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(cleanOrigin) || process.env.NODE_ENV !== 'production') {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({
      service: 'CodeBloom API',
      status: 'ok',
      health: '/api/health',
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'CodeBloom API',
      environment: process.env.NODE_ENV || 'development',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
      sandboxProvider: process.env.JUDGE0_API_URL ? 'judge0' : process.env.LOCAL_PYTHON_SANDBOX !== 'false' ? 'local-isolated' : 'piston',
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api', learningRouter);
  app.use('/api', toolsRouter);
  app.use('/api/interviews', interviewsRouter);
  app.use('/api/admin', adminRouter);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    console.error('[CodeBloom Server Error]', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

const isDirectRun = process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js');
if (isDirectRun) {
  const port = Number(process.env.PORT || 3001);
  const app = createApp();
  const server = http.createServer(app);
  attachLiveInterviewWs(server);
  server.listen(port, () => {
    console.log(`CodeBloom API + Live Audio WS running at http://localhost:${port}`);
  });
}
