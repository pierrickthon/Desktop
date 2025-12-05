import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import argon2 from "argon2";
import jwt, { SignOptions } from "jsonwebtoken";
import { userStore } from "../lib/dataStore";
import { env } from "../config/env";
import { requireAuth } from "../middlewares/auth";

export const authRouter = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const registerSchema = z.object({
  email: z
    .string({ required_error: "Email requis" })
    .trim()
    .regex(EMAIL_REGEX, { message: "Email invalide" }),
  password: z
    .string({ required_error: "Mot de passe requis" })
    .min(12, { message: "Mot de passe : au moins 12 caractères" })
    .refine((val) => /[a-z]/.test(val), {
      message: "Mot de passe : inclure une lettre minuscule",
    })
    .refine((val) => /[A-Z]/.test(val), {
      message: "Mot de passe : inclure une lettre majuscule",
    })
    .refine((val) => /\d/.test(val), {
      message: "Mot de passe : inclure un chiffre",
    })
    .refine((val) => /[^A-Za-z0-9]/.test(val), {
      message: "Mot de passe : inclure un caractère spécial",
    }),
  displayName: z
    .string({ required_error: "Nom requis" })
    .trim()
    .min(2, { message: "Nom : au moins 2 caractères" }),
});

const buildValidationMessage = (err: z.ZodError) => {
  const firstIssue = err.issues[0];
  if (!firstIssue) {
    return "Données invalides";
  }
  const field = firstIssue.path.join(".");
  return field ? `${field} : ${firstIssue.message}` : firstIssue.message;
};

authRouter.post("/register", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, displayName } = registerSchema.parse(req.body);

    const existing = await userStore.findByEmail(email);
    if (existing) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    const passwordHash = await argon2.hash(password);

    const user = await userStore.create({
      email,
      passwordHash,
      displayName,
      role: "READER",
    });

    return res.status(201).json({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res
        .status(400)
        .json({ message: buildValidationMessage(err), errors: err.issues });
    }
    next(err);
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const accessTokenOptions: SignOptions = {
  expiresIn: env.jwtAccessExpiresIn as SignOptions["expiresIn"],
};
const refreshTokenOptions: SignOptions = {
  expiresIn: env.jwtRefreshExpiresIn as SignOptions["expiresIn"],
};

function signAccessToken(user: { id: string; email: string; role: string }) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.jwtAccessSecret, accessTokenOptions);
}

function signRefreshToken(user: { id: string; email: string; role: string }) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.jwtRefreshSecret, refreshTokenOptions);
}

authRouter.post("/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await userStore.findByEmail(email);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    return res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res
        .status(400)
        .json({ message: buildValidationMessage(err), errors: err.issues });
    }
    next(err);
  }
});

authRouter.post("/refresh", async (req: Request, res: Response, next: NextFunction) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (!refreshToken) {
    return res.status(400).json({ message: "Refresh token manquant" });
  }
  try {
    const payload = jwt.verify(refreshToken, env.jwtRefreshSecret) as {
      id: string;
      email: string;
      role: string;
    };
    const accessToken = signAccessToken(payload);
    return res.json({ accessToken });
  } catch (err: unknown) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, async (req: Request, res: Response) => {
  return res.json({ user: req.user });
});


