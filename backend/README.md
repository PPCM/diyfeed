# DIYFeed - Plateforme d'impression 3D personnalisée

## À propos

DIYFeed est une plateforme web professionnelle permettant aux clients de commander des impressions 3D personnalisées, gérer leurs fichiers, obtenir des devis et suivre leurs demandes via une interface moderne et sécurisée.

## Fonctionnalités

- **Catalogue de services** : Liste de prestations d'impression 3D avec options (matière, finition, taille)
- **Configurateur / Générateur de devis** : Upload de fichiers .stl et calcul automatique de devis
- **Espace client sécurisé** : Inscription, connexion, tableau de bord client
- **Back-office admin** : Gestion CRUD des utilisateurs, produits, fichiers, devis
- **Emailing** : Notifications à chaque étape du processus

## Stack technique

- **Backend** : Node.js + Express.js
- **Base de données** : MongoDB + Mongoose
- **Session** : express-session + Redis
- **Frontend** : React.js
- **UI** : Tailwind CSS
- **Sécurité** : bcrypt, Helmet, express-validator
- **Fichiers** : Multer
- **Emails** : Nodemailer
- **Déploiement** : Docker (Alpine-based)

## Installation

### Prérequis

- Node.js (v14+)
- MongoDB
- Redis
- Docker et Docker Compose (pour le déploiement)

### Configuration

1. Cloner le dépôt
   ```bash
   git clone https://github.com/votre-username/diyfeed.git
   cd diyfeed
   ```

2. Installer les dépendances
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd ../frontend
   npm install
   ```

3. Configurer les variables d'environnement
   ```bash
   # Dans le dossier backend
   cp .env.example .env
   # Modifier les valeurs dans .env selon votre environnement
   ```

4. Démarrer l'application en mode développement
   ```bash
   # Backend
   cd backend
   npm run dev

   # Frontend
   cd ../frontend
   npm start
   ```

## Déploiement avec Docker

```bash
# À la racine du projet
docker-compose up -d
```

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
│   │   └── utils/         # Utilitaires
│   ├── uploads/           # Fichiers uploadés
│   ├── .env.example       # Variables d'environnement
│   └── server.js          # Point d'entrée
├── frontend/              # Application React
│   ├── src/
│   │   ├── components/    # Composants React
│   │   ├── context/       # Contextes React
│   │   ├── hooks/         # Hooks personnalisés
│   │   ├── pages/         # Pages de l'application
│   │   ├── services/      # Services API
│   │   └── utils/         # Utilitaires
│   └── public/            # Fichiers statiques
├── docker-compose.yml     # Configuration Docker Compose
└── Dockerfile             # Configuration Docker
```

## Licence

Ce projet est sous licence [MIT](LICENSE).

## Contact

Pour toute question ou suggestion, veuillez contacter l'équipe DIYFeed à contact@diyfeed.com.