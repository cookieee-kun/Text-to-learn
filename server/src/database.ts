import mongoose from "mongoose";

export async function connectDatabase(uri: string) {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 3000,
    heartbeatFrequencyMS: 2000,
    bufferCommands: false,
  });
}

export async function databaseReady() {
  const { db, readyState } = mongoose.connection;
  if (readyState !== 1 || !db) return false;
  try {
    await db.command({ ping: 1 }, { timeoutMS: 1500 });
    return true;
  } catch {
    return false;
  }
}
