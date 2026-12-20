import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sahyadri_x?replicaSet=rs0';

async function bootstrap() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable must be set.');
  }

  await connectDB(MONGO_URI);
  console.log(`MongoDB connected: ${MONGO_URI}`);

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`SAHYADRI X API listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
