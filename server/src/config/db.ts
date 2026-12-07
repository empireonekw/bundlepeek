import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(): Promise<void> {
  let uri = env.MONGO_URI;
  if (!uri) {
    if (env.isProd) throw new Error('MONGO_URI is required in production');
    // Dev convenience: spin up a throwaway MongoDB so the app runs with zero setup.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri('shop');
    console.log('⚠️  MONGO_URI not set — using in-memory MongoDB (data resets on restart)');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('✅ MongoDB connected');
}
