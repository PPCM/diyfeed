# DIYFeed - Plateforme d'impression 3D personnalisée

DIYFeed est une plateforme web professionnelle permettant aux clients de commander des impressions 3D personnalisées, gérer leurs fichiers, obtenir des devis et suivre leurs demandes via une interface moderne et sécurisée.

## Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Architecture technique](#architecture-technique)
- [Installation](#installation)
  - [Prérequis](#prérequis)
  - [Installation en développement](#installation-en-développement)
  - [Installation avec Docker](#installation-avec-docker)
- [Structure du projet](#structure-du-projet)
- [API Documentation](#api-documentation)
- [Sécurité](#sécurité)
- [Licence](#licence)

## Fonctionnalités

### Catalogue de services
- Liste de prestations d'impression 3D
- Pages avec options (matière, finition, taille)
- Descriptions, visuels, caractéristiques techniques

### Configurateur / Générateur de devis
- Upload de fichiers .stl via Multer
- Choix de paramètres d'impression
- Calcul automatique ou estimation affichée
- Génération de devis visible côté client + côté admin

### Espace client sécurisé
- Inscription / Connexion
- Authentification via cookies de session sécurisés
- Sessions stockées dans Redis
- Tableau de bord client (projets, fichiers, devis)

### Back-office admin
- Accès restreint par rôle
- Gestion CRUD des utilisateurs, produits, fichiers, devis
- Tableau de bord global

### Emailing
- Notification à chaque étape (upload, réponse devis, etc.)
- Via Nodemailer ou SMTP externe

## Architecture technique

### Backend
- **Node.js + Express.js** : Serveur API RESTful
- **MongoDB + Mongoose** : Base de données NoSQL
- **Redis + express-session** : Gestion des sessions
- **Multer** : Gestion des uploads de fichiers
- **Nodemailer** : Envoi d'emails
- **bcrypt, Helmet, express-validator** : Sécurité

### Frontend
- **React.js** : Bibliothèque UI
- **React Router** : Gestion des routes
- **Axios** : Requêtes HTTP
- **Tailwind CSS** : Framework CSS
- **Webpack** : Bundling

### Déploiement
- **Docker** : Conteneurisation
- **Docker Compose** : Orchestration multi-conteneurs
- **Nginx** : Serveur web et proxy inverse

## Installation

### Prérequis

- Node.js (v14+)
- MongoDB
- Redis
- Docker et Docker Compose (pour le déploiement)

### Installation en développement

1. Cloner le dépôt
   ```bash
   git clone https://github.com/votre-username/diyfeed.git
   cd diyfeed
   ```

2. Installer les dépendances backend
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Modifier les valeurs dans .env selon votre environnement
   ```

3. Installer les dépendances frontend
   ```bash
   cd ../frontend
   npm install
   ```

4. Démarrer MongoDB et Redis (installation locale ou via Docker)
   ```bash
   # Exemple avec Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   docker run -d -p 6379:6379 --name redis redis:alpine
   ```

5. Démarrer le backend
   ```bash
   cd ../backend
   npm run dev
   ```

6. Démarrer le frontend
   ```bash
   cd ../frontend
   npm start
   ```

7. Accéder à l'application
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Installation avec Docker

1. Cloner le dépôt
   ```bash
   git clone https://github.com/votre-username/diyfeed.git
   cd diyfeed
   ```

2. Configurer les variables d'environnement
   ```bash
   cp .env.example .env
   # Modifier les valeurs dans .env selon votre environnement
   ```

3. Lancer avec Docker Compose
   ```bash
   docker-compose up -d
   ```

4. Accéder à l'application
   - http://localhost

## Structure du projet

```
diyfeed/
├── backend/                # API Node.js/Express
│   ├── src/
│   │   ├── config/        # Configuration
│   │   ├── controllers/   # Contrôleurs
│   │   ├── middlewares/   # Middlewares
│   │   ├── models/        # Modèles Mongoose
│   │   ├── routes/        # Routes API
│   │   ├── services/      # Services métier
│   │   ├── templates/     # Templates d'emails
│   │   └── utils/         # Utilitaires
│   ├── uploads/           # Fichiers uploadés
│   ├── .env.example       # Variables d'environnement
│   ├── Dockerfile         # Configuration Docker
│   └── server.js          # Point d'entrée
├── frontend/              # Application React
│   ├── src/
│   │   ├── components/    # Composants React
│   │   ├── context/       # Contextes React
│   │   ├── hooks/         # Hooks personnalisés
│   │   ├── pages/         # Pages de l'application
│   │   ├── services/      # Services API
│   │   └── utils/         # Utilitaires
│   ├── public/            # Fichiers statiques
│   ├── Dockerfile         # Configuration Docker
│   └── nginx.conf         # Configuration Nginx
├── docker-compose.yml     # Configuration Docker Compose
└── .env.example           # Variables d'environnement pour Docker
```

## API Documentation

L'API RESTful expose les endpoints suivants :

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/verify-email/:token` - Vérification d'email
- `POST /api/auth/forgot-password` - Demande de réinitialisation de mot de passe
- `POST /api/auth/reset-password` - Réinitialisation de mot de passe
- `GET /api/auth/me` - Utilisateur actuel

### Utilisateurs
- `GET /api/users` - Liste des utilisateurs (admin)
- `GET /api/users/:id` - Détails d'un utilisateur
- `PUT /api/users/:id` - Mise à jour d'un utilisateur
- `PUT /api/users/:id/change-password` - Changement de mot de passe
- `DELETE /api/users/:id` - Suppression d'un utilisateur (admin)

### Produits/Services
- `POST /api/products` - Création d'un produit (admin)
- `GET /api/products` - Liste des produits
- `GET /api/products/:id` - Détails d'un produit
- `PUT /api/products/:id` - Mise à jour d'un produit (admin)
- `DELETE /api/products/:id` - Suppression d'un produit (admin)
- `POST /api/products/:id/calculate-price` - Calcul de prix

### Fichiers
- `POST /api/files/upload` - Upload d'un fichier STL
- `GET /api/files/me` - Fichiers de l'utilisateur
- `GET /api/files/all` - Tous les fichiers (admin)
- `GET /api/files/:id` - Détails d'un fichier
- `PUT /api/files/:id` - Mise à jour d'un fichier
- `DELETE /api/files/:id` - Suppression d'un fichier

### Devis
- `POST /api/quotes` - Création d'un devis
- `GET /api/quotes/me` - Devis de l'utilisateur
- `GET /api/quotes/all` - Tous les devis (admin)
- `GET /api/quotes/:id` - Détails d'un devis
- `PUT /api/quotes/:id` - Mise à jour d'un devis (admin)
- `POST /api/quotes/:id/accept` - Acceptation d'un devis
- `POST /api/quotes/:id/reject` - Rejet d'un devis

## Sécurité

DIYFeed implémente plusieurs mesures de sécurité :

- **Authentification** : Sessions sécurisées stockées dans Redis
- **Hachage des mots de passe** : bcrypt avec facteur de coût élevé
- **Protection contre les attaques** : Helmet, CORS, rate limiter
- **Validation des entrées** : express-validator
- **Cookies sécurisés** : httpOnly, secure, SameSite=Strict
- **Autorisations** : Middleware de vérification des rôles et propriétés

## Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.
