/**
 * Script pour inspecter les valeurs des logos de boutiques dans la base de données
 * Affiche toutes les valeurs actuelles pour diagnostiquer les problèmes d'affichage
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Store = require('../models/store.model');

// Connexion à la base de données
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connexion à MongoDB établie');
  } catch (error) {
    console.error('❌ Erreur de connexion à MongoDB:', error.message);
    process.exit(1);
  }
};

// Fonction pour inspecter les logos des boutiques
const debugStoreLogos = async () => {
  try {
    // Trouver toutes les boutiques et afficher leurs logos
    const stores = await Store.find({}, { name: 1, logo: 1 });
    
    console.log('=== Valeurs des logos dans les boutiques ===');
    stores.forEach((store, index) => {
      console.log(`Boutique ${index+1}: ${store.name}`);
      console.log(`- Logo: ${store.logo === null ? 'null' : store.logo === undefined ? 'undefined' : `"${store.logo}"`}`);
    });
    
    console.log(`\nTotal: ${stores.length} boutiques trouvées`);
  } catch (error) {
    console.error('❌ Erreur lors de l\'inspection des logos:', error);
  } finally {
    // Fermer la connexion à la base de données
    mongoose.connection.close();
    console.log('✅ Connexion à MongoDB fermée');
  }
};

// Exécuter le script
const run = async () => {
  await connectDB();
  await debugStoreLogos();
};

run();
