import 'dotenv/config';
import './config/tz.js'; // after dotenv so TZ in .env wins, before any date work
import http from 'node:http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './services/socket.service.js';
import { startReminderJob } from './jobs/reminder.job.js';
import Appointment from './models/Appointment.js';
import mongoose from 'mongoose';
import { validateEnv } from './config/env.js';

const PORT = process.env.PORT || 5050;

try {
  validateEnv();
  await connectDB();
  await Appointment.syncIndexes(); // makes sure the no-double-booking index exists

  const server = http.createServer(app);
  initSocket(server);
  server.listen(PORT, () => console.log(`MHC-AFMS API + realtime running on http://localhost:${PORT}`));

  if (process.env.DISABLE_JOBS !== 'true') startReminderJob();

  // Docker / process managers send SIGTERM: stop accepting requests, then close the database cleanly
  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref(); // do not hang on open sockets
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
} catch (err) {
  console.error('Failed to start server:', err.message);
  process.exit(1);
}
