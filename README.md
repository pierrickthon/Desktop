# Blog Tech Sécurisé

Blog sécurisé pour regrouper toutes les informations autour de la tech, de l'IA et des nouvelles technologies.

## 🏗️ Architecture

Le projet est divisé en deux parties :

- **Backend** : API Node.js/Express/TypeScript avec Prisma et MySQL
- **Frontend** : Application React/TypeScript avec Vite

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+
- MySQL 8.0+
- npm ou yarn

### Installation complète

1. **Cloner le projet** (si applicable)
   ```bash
   git clone <repo-url>
   cd projet-securite
   ```

2. **Backend**

   ```bash
   cd backend
   npm install
   
   📖 **Guide détaillé de la base de données** : `backend/DATABASE_SETUP.md`

3. **Frontend**

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Accéder à l'application**

   - Frontend : http://localhost:5173
   - Backend API : http://localhost:4000

## 📋 Fonctionnalités

### Authentification
- Inscription/Connexion sécurisée
- JWT avec refresh tokens
- Rôles utilisateurs (ADMIN, USER, READER)

### Articles
- Création, édition, consultation d'articles
- Système de tags
- Statuts (DRAFT, PUBLISHED, ARCHIVED)

### Commentaires
- Système de commentaires avec modération
- Seuls les commentaires approuvés sont visibles
- Modération réservée aux admins

### Newsletter
- Formulaire d'inscription RGPD compliant
- Consentement explicite requis
- Possibilité de désinscription

### Administration
- Panneau d'administration (réservé aux admins)
- Gestion des articles
- Modération des commentaires
- Liste des abonnés newsletter

## 🔐 Sécurité

### Backend
- **Hashing** : Argon2 pour les mots de passe
- **JWT** : Access tokens (15min) + Refresh tokens (7 jours)
- **Rate limiting** : Protection contre les abus
- **Helmet** : Headers de sécurité HTTP
- **Validation** : Zod pour toutes les entrées
- **CORS** : Configuré pour autoriser uniquement le frontend

### Frontend
- **XSS Protection** : Échappement des données utilisateur
- **Authentification** : Tokens stockés dans localStorage (à améliorer avec httpOnly cookies en production)
- **Routes protégées** : Vérification des rôles côté client et serveur

## 📡 API Endpoints

Voir les README détaillés dans `backend/README.md` et `frontend/README.md`.

## 🗄️ Base de données

Le schéma Prisma définit les modèles suivants :
- **User** : Utilisateurs avec rôles
- **Article** : Articles du blog
- **Comment** : Commentaires avec statut de modération
- **NewsletterSubscription** : Abonnés newsletter avec consentement RGPD
- **AuditLog** : Logs d'audit (optionnel)

## 🛠️ Technologies utilisées

### Backend
- Node.js + Express
- TypeScript
- Prisma + PostgreSQL
- JWT (jsonwebtoken)
- Argon2 (hashing)
- Zod (validation)
- Helmet, CORS, Rate Limiting

### Frontend
- React 18
- TypeScript
- Vite
- React Router
- TanStack Query (React Query)
- Axios

## 📝 Notes de développement

### Créer un utilisateur admin

Après avoir lancé les migrations, tu peux créer un admin via Prisma Studio :

```bash
cd backend
```


### Variables d'environnement

**Backend** : Créer un fichier `.env` dans `backend/` avec :
```
DATABASE_URL="mysql://root@localhost:3306/secure_tech_blog?schema=public"
JWT_ACCESS_SECRET=change-me-in-production
JWT_REFRESH_SECRET=change-me-in-production
PORT=4000
NODE_ENV=development
```

## 🚨 Production

Pour la production, assure-toi de :

1. **Sécuriser les secrets JWT** : Utiliser des secrets forts et uniques
2. **HTTPS** : Configurer HTTPS pour toutes les communications
3. **Variables d'environnement** : Ne jamais commiter le `.env`
4. **Base de données** : Utiliser une base de données de production sécurisée
5. **Rate limiting** : Ajuster les limites selon tes besoins
6. **CORS** : Restreindre les origines autorisées
7. **Logs** : Configurer un système de logs approprié
8. **Monitoring** : Mettre en place un monitoring d'erreurs

## 📄 Licence

Ce projet est un exemple éducatif de blog sécurisé.

# Desktop
