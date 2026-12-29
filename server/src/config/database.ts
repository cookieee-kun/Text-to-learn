import mongoose from "mongoose";

export class LegacyCourseError extends Error {}

export async function connectDatabase(uri: string) {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 3000,
    heartbeatFrequencyMS: 2000,
    bufferCommands: false,
  });
  const legacy = await mongoose.connection
    .collection("courses")
    .findOne(
      { owner: { $exists: true }, creator: { $exists: false } },
      { projection: { _id: 1 } },
    );
  if (legacy)
    throw new LegacyCourseError(
      "Legacy embedded courses require migration before startup",
    );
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
