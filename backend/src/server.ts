import app from './app.js';
import { config } from './config/index.js';
import { SchedulerService } from './services/schedulerService.js';

const server = app.listen(config.port, () => {
  console.log(`===============================================`);
  console.log(`🚀 KosManage Backend API Server Running`);
  console.log(`📡 URL: http://localhost:${config.port}`);
  console.log(`⚙️  Environment: ${config.nodeEnv}`);
  console.log(`💬 WhatsApp Mode: ${config.whatsapp.enabled ? 'ACTIVE (Meta API)' : 'SIMULATED (Demo)'}`);
  console.log(`===============================================`);

  // Start cron scheduler for daily billing and reminders
  SchedulerService.initScheduler();
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});
