import { createApp } from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";

const start = async () => {
  try {
    await connectDB();
    const app = createApp();
    const port = Number(env.port ?? process.env.PORT ?? 4000);
    const server = app.listen(port, () => {
      console.log(`Backend listening on http://localhost:${port} (NODE_ENV=${env.nodeEnv})`);
    });

    process.on("unhandledRejection", (reason) => {
      console.error("Unhandled Rejection:", reason);
      server.close(() => process.exit(1));
    });

    process.on("uncaughtException", (err) => {
      console.error("Uncaught Exception:", err);
      process.exit(1);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

start();