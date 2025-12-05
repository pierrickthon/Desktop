# Backend - Blog Tech Sécurisé

Backend Node.js/Express/TypeScript pour un blog sécurisé sur la tech, l'IA et les nouvelles technologies.  
Depuis la simplification 2025, l'API repose sur un **data store en mémoire** (`src/lib/dataStore.ts`) pré-rempli avec des utilisateurs/admins de démo : aucune base externe ni Prisma n'est nécessaire pour lancer le projet.

## 🚀 Installation

### Prérequis

- Node.js 18+
- npm ou yarn

### Étapes

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Configurer les variables d'environnement**
   
   Crée un fichier `.env` si besoin pour personnaliser les clés JWT :
   ```env
   JWT_ACCESS_SECRET=dev-access-secret-change-me
   JWT_REFRESH_SECRET=dev-refresh-secret-change-me
   ```

3. **Lancer le serveur en développement**
   ```bash
   npm run dev
   ```

Le serveur sera accessible sur `http://localhost:4000`

## 📁 Structure du projet

```
backend/
├── src/
│   ├── config/          # Configuration (variables d'environnement)
│   ├── lib/             # Utilitaires (data store en mémoire)
│   ├── middlewares/     # Middlewares Express (auth, erreurs)
│   ├── routes/          # Routes API (auth, articles, comments, newsletter)
│   ├── app.ts           # Configuration Express
│   └── server.ts        # Point d'entrée
└── package.json
```

## 🔐 Sécurité

- **Authentification JWT** : Access tokens (15min) + Refresh tokens (7 jours)
- **Hashing des mots de passe** : Argon2
- **Rate limiting** : Protection contre les abus
- **Helmet** : Headers de sécurité HTTP
- **Validation** : Zod pour valider toutes les entrées
- **CORS** : Configuré pour autoriser uniquement le frontend

## 📡 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/refresh` - Rafraîchir le token
- `GET /api/auth/me` - Profil utilisateur (auth requise)

### Articles
- `GET /api/articles` - Liste des articles publiés
- `GET /api/articles/:slug` - Détail d'un article
- `POST /api/articles` - Créer un article (ADMIN/USER)
- `PATCH /api/articles/:id` - Modifier un article (ADMIN/auteur)
- `DELETE /api/articles/:id` - Archiver un article (ADMIN)

### Commentaires
- `GET /api/comments/article/:articleId` - Liste des commentaires approuvés
- `POST /api/comments/article/:articleId` - Créer un commentaire (USER/ADMIN)
- `PATCH /api/comments/:id` - Modérer un commentaire (ADMIN)
- `DELETE /api/comments/:id` - Supprimer un commentaire (ADMIN)

### Newsletter
- `POST /api/newsletter/subscribe` - S'abonner (RGPD compliant)
- `POST /api/newsletter/unsubscribe` - Se désabonner
- `GET /api/newsletter/subscriptions` - Liste des abonnés (ADMIN)

## 🔑 Rôles utilisateurs

- **READER** : Lecture seule
- **USER** : Peut commenter
- **ADMIN** : Gestion complète du contenu + modération

## 🛠️ Scripts disponibles

- `npm run dev` - Développement avec hot-reload
- `npm run build` - Compiler TypeScript
- `npm start` - Lancer en production
- `npm run lint` - Vérifier le style/typage

## 💾 Données de démonstration

Le data store fournit quelques comptes et contenus prêts à l'emploi :

| Rôle  | Email                | Mot de passe        |
|-------|----------------------|---------------------|
| ADMIN | `admin@example.com`  | `Admin123!test`     |
| USER  | `writer@example.com` | `Writer123!test`    |

- 2 articles publiés (`/api/articles`) avec commentaires et abonnés newsletter.
- Les nouveaux inscrits via `POST /api/auth/register` sont ajoutés en tant que `READER` uniquement pour la session courante du serveur (stockage en mémoire).

> ⚠️ Ce mode in-memory est pratique pour les démos/tests. Pour un projet réel, branche un vrai datastore (SQL/NoSQL) et adapte `src/lib/dataStore.ts` en conséquence.

