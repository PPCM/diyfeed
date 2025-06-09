/**
 * Script pour créer un utilisateur administrateur
 * Utile pour les tests et l'initialisation de la base de données
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');

// Charger les variables d'environnement
dotenv.config({ path: path.join(__dirname, '../.env') });

// Modèle User (copié pour éviter les problèmes d'import)
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: {
    type: String,
    unique: true,
    lowercase: true
  },
  password: String,
  role: {
    type: String,
    enum: ['client', 'vendor', 'admin'],
    default: 'client'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);

// Fonction principale
async function createAdmin() {
  try {
    // Se connecter à MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/diyfeed';
    await mongoose.connect(mongoURI);
    console.log('✅ Connexion à MongoDB établie');

    // Données de l'administrateur
    const adminData = {
      firstName: 'Admin',
      lastName: 'DIYFeed',
      email: 'admin@diyfeed.com',
      password: 'Admin123!',
      role: 'admin',
      isVerified: true
    };

    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ email: adminData.email });
    
    if (existingAdmin) {
      console.log('⚠️ Un administrateur avec cet email existe déjà');
      console.log('Email: admin@diyfeed.com');
      console.log('Mot de passe: Admin123!');
      await mongoose.disconnect();
      return;
    }

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminData.password, salt);

    // Créer l'utilisateur admin
    const admin = new User({
      ...adminData,
      password: hashedPassword
    });

    await admin.save();
    
    console.log('✅ Administrateur créé avec succès');
    console.log('Email: admin@diyfeed.com');
    console.log('Mot de passe: Admin123!');

    // Déconnexion de MongoDB
    await mongoose.disconnect();
    console.log('✅ Déconnexion de MongoDB');
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'administrateur:', error);
    process.exit(1);
  }
}

// Exécuter la fonction principale
createAdmin();
