import { requireUser } from "./middlewares/auth.middleware.js";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { environment, readAuthSettings } from "./config/env.js";
import { connectDatabase, LegacyCourseError } from "./config/database.js";

const config = environment.parse(process.env);
const app = createApp(requireUser(readAuthSettings(process.env)));
try {
  await connectDatabase(config.MONGODB_URI);
} catch (error) {
  console.error(
    error instanceof LegacyCourseError
      ? error.message
      : "MongoDB connection failed. Check MONGODB_URI and database availability.",
  );
  process.exit(1);
}

const server = app.listen(config.PORT, () => {
  console.log(`Text-to-Learn API listening on port ${config.PORT}`);
});

let stopping = false;
function shutdown() {
  if (stopping) return;
  stopping = true;
  setTimeout(() => process.exit(1), 10000).unref();
  server.close(async (error) => {
    if (error) process.exitCode = 1;
    await mongoose.disconnect();
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
