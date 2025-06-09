/**
 * Modèle de données Fichier
 * Gère la structure et la validation des fichiers uploadés par les utilisateurs
 */

const mongoose = require('mongoose');

/**
 * Schéma Fichier
 * Définit la structure des documents fichier dans la collection
 */
const fileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: [true, 'Le nom du fichier est requis'],
    trim: true
  },
  originalName: {
    type: String,
    required: [true, 'Le nom original du fichier est requis'],
    trim: true
  },
  path: {
    type: String,
    required: [true, 'Le chemin du fichier est requis']
  },
  mimetype: {
    type: String,
    required: [true, 'Le type MIME est requis']
  },
  size: {
    type: Number,
    required: [true, 'La taille du fichier est requise']
  },
  extension: {
    type: String,
    required: [true, 'L\'extension du fichier est requise']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur est requis']
  },
  isStl: {
    type: Boolean,
    default: false
  },
  stlInfo: {
    volume: Number,     // Volume en cm3
    surfaceArea: Number, // Surface en cm2
    dimensions: {
      x: Number,        // Largeur en mm
      y: Number,        // Profondeur en mm
      z: Number         // Hauteur en mm
    },
    triangles: Number   // Nombre de triangles dans le maillage
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  tags: [String],
  description: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

/**
 * Méthode pour obtenir l'URL complète du fichier
 * @param {string} baseUrl - URL de base du serveur
 * @returns {string} - URL complète du fichier
 */
fileSchema.methods.getFileUrl = function(baseUrl) {
  return `${baseUrl}/${this.path}`;
};

/**
 * Méthode pour vérifier si le fichier est un STL valide
 * @returns {boolean} - True si le fichier est un STL valide avec des informations
 */
fileSchema.methods.isValidStl = function() {
  return this.isStl && 
         this.stlInfo && 
         this.stlInfo.volume > 0 && 
         this.stlInfo.surfaceArea > 0;
};

/**
 * Méthode pour obtenir la taille formatée du fichier
 * @returns {string} - Taille formatée (KB, MB, etc.)
 */
fileSchema.methods.getFormattedSize = function() {
  const bytes = this.size;
  if (bytes < 1024) return bytes + ' bytes';
  if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(2) + ' MB';
  return (bytes / 1073741824).toFixed(2) + ' GB';
};

// Créer et exporter le modèle File
const File = mongoose.model('File', fileSchema);
module.exports = File;
