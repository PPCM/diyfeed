/**
 * Modèle de données Devis
 * Gère la structure et la validation des devis générés pour les clients
 */

const mongoose = require('mongoose');

/**
 * Schéma Devis
 * Définit la structure des documents devis dans la collection
 */
const quoteSchema = new mongoose.Schema({
  quoteNumber: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur est requis']
  },
  files: [{
    file: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'File',
      required: true
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'La quantité doit être d\'au moins 1']
    }
  }],
  products: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    material: {
      type: String,
      required: true
    },
    finishing: {
      type: String
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'La quantité doit être d\'au moins 1']
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, 'Le prix unitaire ne peut pas être négatif']
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Le prix total ne peut pas être négatif']
    }
  }],
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'Le sous-total ne peut pas être négatif']
  },
  taxRate: {
    type: Number,
    default: 20, // 20% de TVA par défaut
    min: [0, 'Le taux de taxe ne peut pas être négatif']
  },
  taxAmount: {
    type: Number,
    required: true,
    min: [0, 'Le montant de la taxe ne peut pas être négatif']
  },
  shippingCost: {
    type: Number,
    default: 0,
    min: [0, 'Les frais d\'expédition ne peuvent pas être négatifs']
  },
  totalAmount: {
    type: Number,
    required: true,
    min: [0, 'Le montant total ne peut pas être négatif']
  },
  customerNotes: {
    type: String,
    trim: true
  },
  adminNotes: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'expired'],
    default: 'draft'
  },
  validUntil: {
    type: Date,
    required: true
  },
  estimatedDelivery: {
    min: {
      type: Number, // Jours minimum
      required: true
    },
    max: {
      type: Number, // Jours maximum
      required: true
    }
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
 * Méthode pour vérifier si le devis est encore valide
 * @returns {boolean} - True si le devis est encore valide, sinon False
 */
quoteSchema.methods.isValid = function() {
  return new Date() < this.validUntil;
};

/**
 * Méthode pour calculer le montant total du devis
 * @returns {number} - Montant total calculé
 */
quoteSchema.methods.calculateTotal = function() {
  // Calculer le sous-total
  const subtotal = this.products.reduce((sum, item) => sum + item.totalPrice, 0);
  
  // Calculer le montant de la taxe
  const taxAmount = (subtotal * this.taxRate) / 100;
  
  // Calculer le montant total
  const totalAmount = subtotal + taxAmount + this.shippingCost;
  
  // Mettre à jour les valeurs
  this.subtotal = parseFloat(subtotal.toFixed(2));
  this.taxAmount = parseFloat(taxAmount.toFixed(2));
  this.totalAmount = parseFloat(totalAmount.toFixed(2));
  
  return this.totalAmount;
};

/**
 * Méthode pour générer un numéro de devis unique
 * @returns {string} - Numéro de devis généré
 */
quoteSchema.statics.generateQuoteNumber = async function() {
  const date = new Date();
  const year = date.getFullYear().toString().substr(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  
  // Trouver le dernier numéro de devis pour ce mois
  const lastQuote = await this.findOne({
    quoteNumber: new RegExp(`^Q${year}${month}`)
  }).sort({ quoteNumber: -1 });
  
  let sequenceNumber = 1;
  if (lastQuote) {
    const lastSequence = parseInt(lastQuote.quoteNumber.substr(5), 10);
    sequenceNumber = lastSequence + 1;
  }
  
  // Formater le numéro de séquence sur 4 chiffres
  const sequence = sequenceNumber.toString().padStart(4, '0');
  
  return `Q${year}${month}${sequence}`;
};

/**
 * Middleware pre-save pour générer un numéro de devis si nécessaire
 * @param {Function} next - Fonction middleware suivante
 * @returns {void}
 */
quoteSchema.pre('save', async function(next) {
  // Générer un numéro de devis s'il n'existe pas
  if (!this.quoteNumber) {
    try {
      this.quoteNumber = await this.constructor.generateQuoteNumber();
    } catch (error) {
      return next(error);
    }
  }
  
  // Calculer le montant total si nécessaire
  if (!this.totalAmount || this.isModified('products') || this.isModified('taxRate') || this.isModified('shippingCost')) {
    this.calculateTotal();
  }
  
  next();
});

// Créer et exporter le modèle Quote
const Quote = mongoose.model('Quote', quoteSchema);
module.exports = Quote;
