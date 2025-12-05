import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { articleStore, commentStore, userStore } from "../lib/dataStore";
import { requireAuth, requireRole } from "../middlewares/auth";

export const commentRouter = Router();

const commentInputSchema = z.object({
  content: z.string().min(1).max(1000),
});

// Liste des commentaires approuvés pour un article
commentRouter.get("/article/:articleId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await commentStore.listApprovedByArticle(req.params.articleId);
    const enriched = await Promise.all(
      items.map(async (comment) => {
        const author = await userStore.findById(comment.authorId);
        return {
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt,
          author: author
            ? {
                id: author.id,
                displayName: author.displayName,
              }
            : undefined,
        };
      })
    );
    res.json(enriched);
  } catch (err: unknown) {
    next(err);
  }
});

// Création commentaire (USER ou ADMIN)
commentRouter.post(
  "/article/:articleId",
  requireAuth,
  requireRole(["USER", "ADMIN"]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { content } = commentInputSchema.parse(req.body);
      const article = await articleStore.findById(req.params.articleId);
      if (!article || article.status !== "PUBLISHED") {
        return res.status(404).json({ message: "Article non trouvé" });
      }

      const comment = await commentStore.create({
        content,
        articleId: article.id,
        authorId: req.user!.id,
        status: "PENDING",
      });
      res.status(201).json(comment);
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: err.errors });
      }
      next(err);
    }
  }
);

// Modération commentaire
const moderationSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
});

commentRouter.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = moderationSchema.parse(req.body);
      const comment = await commentStore.updateStatus(req.params.id, status);
      if (!comment) {
        return res.status(404).json({ message: "Commentaire non trouvé" });
      }
      res.json(comment);
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: err.errors });
      }
      next(err);
    }
  }
);

commentRouter.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const deleted = await commentStore.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Commentaire non trouvé" });
      }
      res.status(204).send();
    } catch (err: unknown) {
      next(err);
    }
  }
);


