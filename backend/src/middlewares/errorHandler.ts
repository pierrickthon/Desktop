import { NextFunction, Request, Response } from "express";

interface ErrorWithStatus extends Error {
  status?: number;
}

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err);
  const error = err as ErrorWithStatus;
  const status = error.status || 500;
  const message = error.message || "Erreur serveur";
  res.status(status).json({ message });
};


