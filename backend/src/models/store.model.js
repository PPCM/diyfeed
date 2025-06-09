/**
 * Modèle de données Boutique
 * Gère la structure et la validation des boutiques vendeurs sur la plateforme
 */

const mongoose = require('mongoose');

/**
 * Schéma Boutique
 * Définit la structure des documents boutique dans la collection
 */
const storeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom de la boutique est requis'],
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'La description de la boutique est requise'],
    trim: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  logo: {
    type: String,
    default: null
  },
  coverImage: {
    type: String,
    default: '/uploads/stores/default-cover.jpg'
  },
  address: {
    street: String,
    city: String,
    zipCode: String,
    country: String
  },
  contactEmail: {
    type: String,
    required: [true, 'L\'email de contact est requis']
  },
  contactPhone: String,
  socialMedia: {
    facebook: String,
    instagram: String,
    twitter: String,
    linkedin: String
  },
  businessHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  specialties: [String],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

/**
 * Méthode pour générer un slug à partir du nom de la boutique
 * @param {string} name - Nom de la boutique
 * @returns {string} - Slug généré
 */
storeSchema.statics.generateSlug = function(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Middleware pre-save pour générer automatiquement un slug si non fourni
 */
storeSchema.pre('save', function(next) {
  if (!this.slug) {
    this.slug = this.constructor.generateSlug(this.name);
  }
  next();
});

// Créer et exporter le modèle Store
const Store = mongoose.model('Store', storeSchema);
module.exports = Store;
