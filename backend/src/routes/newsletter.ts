import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { newsletterStore } from "../lib/dataStore";
import { requireAuth, requireRole } from "../middlewares/auth";

export const newsletterRouter = Router();

const subscribeSchema = z.object({
  email: z.string().email(),
  consent: z.literal(true),
  consentVersion: z.string().min(1),
  source: z.string().optional(),
});

newsletterRouter.post("/subscribe", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, consentVersion, source } = subscribeSchema.parse(req.body);

    const existing = await newsletterStore.findActiveByEmail(email);
    if (existing) {
      return res.status(200).json({ message: "Déjà abonné" });
    }

    const subscription = await newsletterStore.create({
      email,
      consentVersion,
      source,
    });

    // Ici, dans un vrai projet, tu enverrais un email de confirmation (double opt-in).

    res.status(201).json(subscription);
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: "Données invalides", errors: err.errors });
    }
    next(err);
  }
});

const unsubscribeSchema = z.object({
  email: z.string().email(),
});

newsletterRouter.post("/unsubscribe", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = unsubscribeSchema.parse(req.body);
    await newsletterStore.unsubscribe(email);
    res.json({ message: "Désinscription prise en compte" });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: "Données invalides", errors: err.errors });
    }
    next(err);
  }
});

// Liste des abonnés (admin-only)
newsletterRouter.get(
  "/subscriptions",
  requireAuth,
  requireRole("ADMIN"),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const subs = await newsletterStore.listActive();
      res.json(subs);
    } catch (err) {
      next(err);
    }
  }
);


