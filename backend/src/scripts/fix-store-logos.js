/**
 * Script pour corriger les références aux logos dans les boutiques
 * - Remplace les chemins obsolètes par null
 * - Normalise les chemins existants
 * - Vérifie l'existence des fichiers logo
 */

require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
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

// Chemin vers le dossier uploads
const UPLOAD_DIR = path.resolve(__dirname, '../../public');

// Fonction pour vérifier l'existence d'un fichier
const fileExists = async (filePath) => {
  try {
    const fullPath = path.join(UPLOAD_DIR, filePath.replace(/^\//, ''));
    return fs.existsSync(fullPath);
  } catch (error) {
    return false;
  }
};

// Fonction pour normaliser un chemin de logo
const normalizePath = (logoPath) => {
  if (!logoPath) return null;
  
  // Si c'est une URL complète, on la laisse telle quelle
  if (logoPath.startsWith('http://') || logoPath.startsWith('https://')) {
    return logoPath;
  }
  
  // Sinon on normalise le chemin relatif
  let normalizedPath = logoPath.replace(/^\/+/, ''); // Enlever les '/' du début
  
  // Ajouter 'uploads/stores/logos/' au début si ce n'est pas déjà le cas
  if (!normalizedPath.startsWith('uploads/') && !normalizedPath.startsWith('public/')) {
    if (normalizedPath.startsWith('logo/')) {
      normalizedPath = 'uploads/stores/logos/' + normalizedPath.substring(5);
    } else {
      normalizedPath = 'uploads/stores/logos/' + normalizedPath;
    }
  }
  
  return normalizedPath;
};

// Fonction pour corriger les boutiques sans logo
const fixMissingLogos = async () => {
  try {
    // Liste des anciens chemins de logo par défaut ou invalides à remplacer par null
    const badPaths = [
      '/uploads/stores/default-logo.png',
      'uploads/stores/default-logo.png',
      '/uploads/stores/logos/default-logo.png',
      'uploads/stores/logos/default-logo.png',
      'default-logo.png'
    ];
    
    // Mettre à jour toutes les boutiques avec un chemin invalide
    const result = await Store.updateMany(
      { logo: { $in: badPaths } },
      { $set: { logo: null } }
    );
    
    console.log(`✅ ${result.modifiedCount} boutiques avec des chemins obsolètes ont été mises à jour.`);
  } catch (error) {
    console.error('❌ Erreur lors de la correction des logos manquants:', error);
  }
};

// Fonction pour normaliser tous les chemins de logo
const normalizeLogoPaths = async () => {
  try {
    // Récupérer toutes les boutiques avec un logo
    const stores = await Store.find({ logo: { $ne: null } });
    let updatedCount = 0;
    
    // Pour chaque boutique, normaliser le chemin du logo
    for (const store of stores) {
      const originalPath = store.logo;
      const normalizedPath = normalizePath(originalPath);
      
      // Vérifier si le fichier existe
      const exists = await fileExists(normalizedPath);
      
      // Si le chemin a changé ou le fichier n'existe pas, mettre à jour
      if (originalPath !== normalizedPath || !exists) {
        // Si le fichier n'existe pas, définir le logo à null
        const newPath = exists ? normalizedPath : null;
        
        await Store.updateOne(
          { _id: store._id },
          { $set: { logo: newPath } }
        );
        
        updatedCount++;
        console.log(`Boutique "${store.name}": ${originalPath} -> ${newPath || 'null'}`);
      }
    }
    
    console.log(`✅ ${updatedCount} chemins de logo ont été normalisés.`);
  } catch (error) {
    console.error('❌ Erreur lors de la normalisation des chemins:', error);
  }
};

// Exécuter le script complet
const run = async () => {
  await connectDB();
  console.log('🔍 Correction des logos manquants ou invalides...');
  await fixMissingLogos();
  
  console.log('\n🔍 Normalisation des chemins de logo existants...');
  await normalizeLogoPaths();
  
  // Fermer la connexion à la base de données
  mongoose.connection.close();
  console.log('\n✅ Traitement terminé. Connexion à MongoDB fermée.');
};

run();
