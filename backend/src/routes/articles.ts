import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { articleStore } from "../lib/dataStore";
import { requireAuth, requireRole } from "../middlewares/auth";

export const articleRouter = Router();

const articleInputSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(10),
  excerpt: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  tags: z.array(z.string()).optional(),
});

// Listing public des articles publiés
articleRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 10, 50);
  const skip = (page - 1) * limit;
  try {
    const { items, total } = await articleStore.listPublished(skip, limit);
    res.json({
      items: items.map((article) => ({
        id: article.id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        publishedAt: article.publishedAt,
        tags: article.tags,
      })),
      total,
      page,
      limit,
    });
  } catch (err: unknown) {
    next(err);
  }
});

// Détail article par slug
articleRouter.get("/:slug", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const article = await articleStore.findBySlug(req.params.slug);
    if (!article || article.status !== "PUBLISHED") {
      return res.status(404).json({ message: "Article non trouvé" });
    }
    res.json(article);
  } catch (err: unknown) {
    next(err);
  }
});

// Création d'article (ADMIN ou USER si tu veux des auteurs)
articleRouter.post(
  "/",
  requireAuth,
  requireRole(["ADMIN", "USER"]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = articleInputSchema.parse(req.body);
      const slugBase = data.title
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

      // slug unique
      let slug = slugBase;
      let counter = 1;
      while (await articleStore.findBySlug(slug)) {
        slug = `${slugBase}-${counter++}`;
      }

      const article = await articleStore.create({
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        status: data.status ?? "DRAFT",
        tags: data.tags ?? [],
        slug,
        authorId: req.user!.id,
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
      });
      res.status(201).json(article);
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: err.errors });
      }
      next(err);
    }
  }
);

// Mise à jour article
articleRouter.patch(
  "/:id",
  requireAuth,
  requireRole(["ADMIN", "USER"]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = articleInputSchema.partial().parse(req.body);

      const existing = await articleStore.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Article non trouvé" });
      }
      // Si l'utilisateur n'est pas admin, il doit être l'auteur
      if (req.user!.role !== "ADMIN" && existing.authorId !== req.user!.id) {
        return res.status(403).json({ message: "Accès refusé" });
      }

      const article = await articleStore.update(req.params.id, {
        ...data,
        publishedAt:
          data.status === "PUBLISHED" && !existing.publishedAt
            ? new Date()
            : existing.publishedAt ?? null,
      });
      if (!article) {
        return res.status(404).json({ message: "Article non trouvé" });
      }
      res.json(article);
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: err.errors });
      }
      return next(err);
    }
  }
);

// Suppression logique (archivage)
articleRouter.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const article = await articleStore.update(req.params.id, { status: "ARCHIVED" });
      if (!article) {
        return res.status(404).json({ message: "Article non trouvé" });
      }
      res.json(article);
    } catch (err: unknown) {
      next(err);
    }
  }
);


