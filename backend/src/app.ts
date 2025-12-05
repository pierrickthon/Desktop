import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import { json } from "body-parser";
import path from "path";
import { existsSync } from "fs";
import { env } from "./config/env";
import { authRouter } from "./routes/auth";
import { articleRouter } from "./routes/articles";
import { commentRouter } from "./routes/comments";
import { newsletterRouter } from "./routes/newsletter";
import { errorHandler } from "./middlewares/errorHandler";


export const createApp = () => {
  const app = express();

  // Middlewares globaux
  app.use(helmet());
  app.use(
    cors({
      origin: ["http://localhost:5173", "http://localhost:3000"],
      credentials: true,
    })
  );
  app.use(json());
  app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"));

  // Rate limiting global simple
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(globalLimiter);

  // Routes API
  app.use("/api/auth", authRouter);
  app.use("/api/articles", articleRouter);
  app.use("/api/comments", commentRouter);
  app.use("/api/newsletter", newsletterRouter);

  // Frontend statique (fallback SPA) si le build existe
  const frontendDistPath = path.resolve(process.cwd(), "../frontend/dist");
  if (existsSync(frontendDistPath)) {
    app.use(express.static(frontendDistPath));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        return next();
      }
      return res.sendFile(path.join(frontendDistPath, "index.html"));
    });
  }

  // Gestion des erreurs
  app.use(errorHandler);

  return app;
};