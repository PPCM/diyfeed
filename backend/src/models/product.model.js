/**
 * Modèle de données Produit (Service d'impression 3D)
 * Gère la structure et la validation des services d'impression 3D proposés
 */

const mongoose = require('mongoose');

/**
 * Schéma Produit
 * Définit la structure des documents produit dans la collection
 */
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du service est requis'],
    trim: true
  },
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    required: [true, 'La boutique associée est requise']
  },
  description: {
    type: String,
    required: [true, 'La description du service est requise'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: ['impression', 'finition', 'conception', 'autre']
  },
  imageUrl: {
    type: String,
    default: '/uploads/products/default.jpg'
  },
  slug: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  materials: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    priceMultiplier: {
      type: Number,
      default: 1.0
    },
    available: {
      type: Boolean,
      default: true
    }
  }],
  finishings: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    priceMultiplier: {
      type: Number,
      default: 1.0
    },
    available: {
      type: Boolean,
      default: true
    }
  }],
  basePrice: {
    type: Number,
    required: [true, 'Le prix de base est requis'],
    min: [0, 'Le prix ne peut pas être négatif']
  },
  priceUnit: {
    type: String,
    enum: ['cm3', 'cm2', 'unité', 'heure'],
    default: 'cm3'
  },
  minOrderQuantity: {
    type: Number,
    default: 1
  },
  leadTimeMin: {
    type: Number, // Temps minimum de production en jours
    default: 1
  },
  leadTimeMax: {
    type: Number, // Temps maximum de production en jours
    default: 3
  },
  technicalSpecs: {
    type: Map,
    of: String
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
}, { timestamps: true });

/**
 * Méthode pour calculer le prix en fonction des paramètres
 * @param {Object} params - Paramètres pour le calcul du prix
 * @param {string} params.materialName - Nom du matériau choisi
 * @param {string} params.finishingName - Nom de la finition choisie
 * @param {number} params.quantity - Quantité (en unité de prix)
 * @returns {number} - Prix calculé
 */
productSchema.methods.calculatePrice = function(params) {
  let price = this.basePrice;
  
  // Appliquer le multiplicateur de matériau
  if (params.materialName) {
    const material = this.materials.find(m => m.name === params.materialName);
    if (material && material.available) {
      price *= material.priceMultiplier;
    }
  }
  
  // Appliquer le multiplicateur de finition
  if (params.finishingName) {
    const finishing = this.finishings.find(f => f.name === params.finishingName);
    if (finishing && finishing.available) {
      price *= finishing.priceMultiplier;
    }
  }
  
  // Multiplier par la quantité
  if (params.quantity && params.quantity > 0) {
    price *= params.quantity;
  } else {
    price *= this.minOrderQuantity;
  }
  
  return parseFloat(price.toFixed(2));
};

/**
 * Méthode pour estimer le délai de livraison
 * @param {Object} params - Paramètres pour l'estimation du délai
 * @param {number} params.quantity - Quantité commandée
 * @returns {Object} - Délai estimé {min, max} en jours
 */
productSchema.methods.estimateLeadTime = function(params) {
  let multiplier = 1;
  
  // Ajuster le délai en fonction de la quantité
  if (params.quantity > 10) {
    multiplier = 1.5;
  } else if (params.quantity > 20) {
    multiplier = 2;
  }
  
  return {
    min: Math.ceil(this.leadTimeMin * multiplier),
    max: Math.ceil(this.leadTimeMax * multiplier)
  };
};

/**
 * Méthode statique pour générer un slug à partir du nom du produit
 * @param {string} name - Nom du produit
 * @returns {string} - Slug généré
 */
productSchema.statics.generateSlug = function(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Middleware pre-save pour générer automatiquement un slug si non fourni
 */
productSchema.pre('save', function(next) {
  if (!this.slug) {
    this.slug = this.constructor.generateSlug(this.name);
  }
  next();
});

// Créer et exporter le modèle Product
const Product = mongoose.model('Product', productSchema);
module.exports = Product;
