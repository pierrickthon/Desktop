import { randomUUID } from "crypto";

export type Role = "ADMIN" | "USER" | "READER";
export type ArticleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type CommentStatus = "PENDING" | "APPROVED" | "REJECTED";

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  status: ArticleStatus;
  tags: string[];
  authorId: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Comment = {
  id: string;
  content: string;
  status: CommentStatus;
  createdAt: Date;
  updatedAt: Date;
  articleId: string;
  authorId: string;
};

export type NewsletterSubscription = {
  id: string;
  email: string;
  consentGivenAt: Date;
  consentVersion: string;
  unsubscribedAt: Date | null;
  source?: string;
  createdAt: Date;
  userId?: string | null;
};

const seededUsers: User[] = [
  {
    id: "user-admin-1",
    email: "admin@example.com",
    displayName: "Admin Demo",
    role: "ADMIN",
    passwordHash:
      "$argon2id$v=19$m=65536,t=3,p=4$+UzC9bHrwHmQNZKMG1e5sQ$RU9MJuGpDa5DA3jnX2jYKLLrY6PozdazBL/XvxVZbi4",
    isActive: true,
    createdAt: new Date("2024-01-01T10:00:00.000Z"),
    updatedAt: new Date("2024-01-01T10:00:00.000Z"),
  },
  {
    id: "user-writer-1",
    email: "writer@example.com",
    displayName: "Rédacteur Demo",
    role: "USER",
    passwordHash:
      "$argon2id$v=19$m=65536,t=3,p=4$KBTHp4lFEkLZYItcCYKpmA$YnHyOOiAd/8MA+vI+VBXHawkmxszFvtv/gCLzelNaSs",
    isActive: true,
    createdAt: new Date("2024-01-05T12:00:00.000Z"),
    updatedAt: new Date("2024-01-05T12:00:00.000Z"),
  },
];

const seededArticles: Article[] = [
  {
    id: "article-1",
    title: "Sécuriser une API Node.js en 2025",
    slug: "securiser-api-node-2025",
    content:
      "Conseils pratiques pour renforcer la sécurité d'une API Node.js : headers, rate limiting, tests, surveillance...",
    excerpt: "Checklist sécurité 2025 pour vos APIs Node.js.",
    status: "PUBLISHED",
    tags: ["security", "node", "best-practices"],
    authorId: "user-admin-1",
    publishedAt: new Date("2024-02-10T09:30:00.000Z"),
    createdAt: new Date("2024-02-01T08:00:00.000Z"),
    updatedAt: new Date("2024-02-10T09:30:00.000Z"),
  },
  {
    id: "article-2",
    title: "Gestion des secrets pour les projets IA",
    slug: "gestion-secrets-projets-ia",
    content:
      "Tour d'horizon des outils (Vault, Doppler, AWS Secrets Manager) et des pièges à éviter pour vos pipelines IA.",
    excerpt: "Secrets & IA : bonnes pratiques DevSecOps.",
    status: "PUBLISHED",
    tags: ["ai", "security", "devsecops"],
    authorId: "user-writer-1",
    publishedAt: new Date("2024-03-12T15:45:00.000Z"),
    createdAt: new Date("2024-03-01T11:00:00.000Z"),
    updatedAt: new Date("2024-03-12T15:45:00.000Z"),
  },
];

const seededComments: Comment[] = [
  {
    id: "comment-1",
    content: "Merci pour les conseils, surtout la partie sur les tests de charge.",
    status: "APPROVED",
    createdAt: new Date("2024-02-12T10:00:00.000Z"),
    updatedAt: new Date("2024-02-12T10:00:00.000Z"),
    articleId: "article-1",
    authorId: "user-writer-1",
  },
];

const seededSubscriptions: NewsletterSubscription[] = [
  {
    id: "newsletter-1",
    email: "admin@example.com",
    consentGivenAt: new Date("2024-01-01T10:05:00.000Z"),
    consentVersion: "v1",
    unsubscribedAt: null,
    source: "seed",
    createdAt: new Date("2024-01-01T10:05:00.000Z"),
    userId: "user-admin-1",
  },
];

const users = [...seededUsers];
const articles = [...seededArticles];
const comments = [...seededComments];
const newsletterSubscriptions = [...seededSubscriptions];

const now = () => new Date();

export const userStore = {
  async findByEmail(email: string) {
    return users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  },
  async findById(id: string) {
    return users.find((user) => user.id === id);
  },
  async create(data: { email: string; passwordHash: string; displayName: string; role?: Role }) {
    const user: User = {
      id: randomUUID(),
      email: data.email,
      passwordHash: data.passwordHash,
      displayName: data.displayName,
      role: data.role ?? "READER",
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    };
    users.push(user);
    return user;
  },
};

export const articleStore = {
  async listPublished(skip: number, take: number) {
    const published = articles
      .filter((article) => article.status === "PUBLISHED")
      .sort((a, b) => {
        const aDate = a.publishedAt?.getTime() ?? 0;
        const bDate = b.publishedAt?.getTime() ?? 0;
        return bDate - aDate;
      });
    return {
      total: published.length,
      items: published.slice(skip, skip + take),
    };
  },
  async findBySlug(slug: string) {
    return articles.find((article) => article.slug === slug);
  },
  async findById(id: string) {
    return articles.find((article) => article.id === id);
  },
  async findByAuthorSlug(slug: string) {
    return articles.find((article) => article.slug === slug);
  },
  async create(data: {
    title: string;
    content: string;
    excerpt?: string;
    status: ArticleStatus;
    tags: string[];
    slug: string;
    authorId: string;
    publishedAt: Date | null;
  }) {
    const article: Article = {
      id: randomUUID(),
      title: data.title,
      content: data.content,
      excerpt: data.excerpt,
      status: data.status,
      tags: data.tags,
      slug: data.slug,
      authorId: data.authorId,
      publishedAt: data.publishedAt,
      createdAt: now(),
      updatedAt: now(),
    };
    articles.push(article);
    return article;
  },
  async update(id: string, data: Partial<Omit<Article, "id" | "createdAt">>) {
    const article = articles.find((item) => item.id === id);
    if (!article) {
      return null;
    }
    Object.assign(article, data, { updatedAt: now() });
    return article;
  },
};

export const commentStore = {
  async listApprovedByArticle(articleId: string) {
    return comments
      .filter((comment) => comment.articleId === articleId && comment.status === "APPROVED")
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  },
  async create(data: { content: string; articleId: string; authorId: string; status: CommentStatus }) {
    const comment: Comment = {
      id: randomUUID(),
      content: data.content,
      articleId: data.articleId,
      authorId: data.authorId,
      status: data.status,
      createdAt: now(),
      updatedAt: now(),
    };
    comments.push(comment);
    return comment;
  },
  async updateStatus(id: string, status: CommentStatus) {
    const comment = comments.find((item) => item.id === id);
    if (!comment) {
      return null;
    }
    comment.status = status;
    comment.updatedAt = now();
    return comment;
  },
  async delete(id: string) {
    const index = comments.findIndex((item) => item.id === id);
    if (index >= 0) {
      comments.splice(index, 1);
      return true;
    }
    return false;
  },
};

export const newsletterStore = {
  async findActiveByEmail(email: string) {
    return newsletterSubscriptions.find(
      (sub) => sub.email.toLowerCase() === email.toLowerCase() && sub.unsubscribedAt === null
    );
  },
  async create(data: { email: string; consentVersion: string; source?: string }) {
    const subscription: NewsletterSubscription = {
      id: randomUUID(),
      email: data.email,
      consentVersion: data.consentVersion,
      source: data.source,
      consentGivenAt: now(),
      createdAt: now(),
      unsubscribedAt: null,
    };
    newsletterSubscriptions.push(subscription);
    return subscription;
  },
  async unsubscribe(email: string) {
    newsletterSubscriptions.forEach((sub) => {
      if (sub.email.toLowerCase() === email.toLowerCase() && sub.unsubscribedAt === null) {
        sub.unsubscribedAt = now();
      }
    });
  },
  async listActive() {
    return newsletterSubscriptions
      .filter((sub) => sub.unsubscribedAt === null)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },
};


