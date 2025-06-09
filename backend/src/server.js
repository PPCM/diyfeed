/**
 * Fichier principal du serveur DIYFeed
 * Initialise et configure l'application Express avec tous les middlewares nécessaires
 */

const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const RedisStore = require('connect-redis').default;
const { createClient } = require('redis');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');
const dotenv = require('dotenv');

// Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const fileRoutes = require('./routes/file.routes');
const quoteRoutes = require('./routes/quote.routes');
const healthRoutes = require('./routes/health.routes');
const storeRoutes = require('./routes/store.routes');

// Middlewares
const { errorHandler } = require('./middlewares/error.middleware');
const notFoundHandler = require('./middlewares/notFound.middleware');

// Chargement des variables d'environnement
dotenv.config();

// Initialisation de l'application Express
const app = express();
const PORT = process.env.PORT || 5000;

// Configuration de Redis pour les sessions
const redisClient = createClient({
  url: process.env.REDIS_URL,
  password: process.env.REDIS_PASSWORD
});

// Connexion à Redis
(async () => {
  try {
    await redisClient.connect();
    console.log('✅ Connexion à Redis établie');
  } catch (err) {
    console.error('❌ Erreur de connexion à Redis:', err);
  }
})();

// Servir les fichiers statiques (uploads)
// Configurations optimisées pour Docker avec points de montage
app.use('/logo', express.static(path.join(__dirname, '..', 'public/logo')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'public/uploads')));
console.log('Dossiers statiques configurés:', {
  logo: path.join(__dirname, '..', 'public/logo'),
  uploads: path.join(__dirname, '..', 'public/uploads')
});

// Middlewares de base
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet()); // Sécurité HTTP
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Configuration du rate limiter pour prévenir les attaques par force brute
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limite chaque IP à 100 requêtes par fenêtre
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Configuration des sessions avec Redis
app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // true en production
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 heures
    sameSite: 'strict'
  }
}));

// Dossier pour les fichiers uploadés
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Middleware pour gérer les erreurs 404 de manière plus silencieuse
app.use(notFoundHandler);

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/stores', storeRoutes);

// Middleware de gestion des erreurs
app.use(errorHandler);

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connexion à MongoDB établie');
    // Démarrage du serveur après connexion à la base de données
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Erreur de connexion à MongoDB:', err);
    process.exit(1);
  });

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  console.error('Erreur non gérée:', err);
  process.exit(1);
});
