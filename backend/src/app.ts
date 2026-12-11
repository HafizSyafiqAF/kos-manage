import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import routes from './routes/index.js';
import { config } from './config/index.js';
import { prisma } from './prisma.js';
import { errorResponse } from './utils/response.js';

const app = express();

// Middleware
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static serving for public damage report & room catalog photos
app.use('/uploads/damage', express.static(path.join(config.uploadDir, 'damage')));
app.use('/uploads/rooms', express.static(path.join(config.uploadDir, 'rooms')));

// Health check and System Status endpoint
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({
      status: 'UP',
      timestamp: new Date().toISOString(),
      database: 'CONNECTED',
      whatsapp: {
        configured: config.whatsapp.enabled,
        mode: config.whatsapp.enabled ? 'ACTIVE (Meta Cloud API)' : 'SIMULATED (Demo Mode)',
        adminNumber: config.whatsapp.adminNumber,
      },
    });
  } catch (err: any) {
    return res.status(503).json({
      status: 'DOWN',
      database: 'DISCONNECTED',
      error: err.message,
    });
  }
});

// Mount API routes
app.use('/api', routes);

// 404 Not Found Handler
app.use((req: Request, res: Response) => {
  return errorResponse(res, `Rute tidak ditemukan: ${req.method} ${req.originalUrl}`, 404);
});

// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Unhandled Error]', err);
  const status = err.status || 500;
  const message = err.message || 'Terjadi kesalahan internal pada server';
  return errorResponse(res, message, status, process.env.NODE_ENV === 'development' ? err.stack : undefined);
});

export default app;
