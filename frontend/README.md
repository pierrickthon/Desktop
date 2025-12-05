# Frontend - Blog Tech Sécurisé

Frontend React/TypeScript pour le blog tech sécurisé.

## 🚀 Installation

### Prérequis

- Node.js 18+
- npm ou yarn

### Étapes

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

L'application sera accessible sur `http://localhost:5173`

## 📁 Structure du projet

```
frontend/
├── src/
│   ├── components/      # Composants réutilisables (Layout, ProtectedRoute, NewsletterForm)
│   ├── contexts/        # Contextes React (AuthContext)
│   ├── lib/             # Utilitaires (API client)
│   ├── pages/           # Pages de l'application
│   ├── types/            # Types TypeScript
│   ├── App.tsx           # Composant racine avec routing
│   ├── main.tsx          # Point d'entrée
│   └── index.css         # Styles globaux
└── package.json
```

## 🔐 Fonctionnalités

- **Authentification** : Connexion/Inscription avec JWT
- **Articles** : Liste et détail des articles
- **Commentaires** : Système de commentaires avec modération
- **Newsletter** : Formulaire d'inscription RGPD compliant
- **Admin** : Panneau d'administration (réservé aux admins)

## 🛠️ Scripts disponibles

- `npm run dev` - Développement avec hot-reload
- `npm run build` - Compiler pour la production
- `npm run preview` - Prévisualiser le build de production
- `npm run lint` - Linter le code

## 🔗 Configuration

Le proxy est configuré dans `vite.config.ts` pour rediriger les requêtes `/api` vers le backend (`http://localhost:4000`).

