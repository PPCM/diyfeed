/**
 * Modèle de données Utilisateur
 * Gère la structure et la validation des données utilisateur dans MongoDB
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

/**
 * Schéma Utilisateur
 * Définit la structure des documents utilisateur dans la collection
 */
const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Veuillez fournir un email valide']
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est requis'],
    minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères']
  },
  role: {
    type: String,
    enum: ['client', 'vendor', 'admin'],
    default: 'client'
  },
  stores: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store'
  }],
  isVendorVerified: {
    type: Boolean,
    default: false
  },
  company: {
    type: String,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    street: String,
    city: String,
    postalCode: String,
    country: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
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
 * Middleware pre-save pour hacher le mot de passe avant enregistrement
 * @param {Function} next - Fonction middleware suivante
 * @returns {void}
 */
userSchema.pre('save', async function(next) {
  // Uniquement hacher le mot de passe s'il a été modifié ou est nouveau
  if (!this.isModified('password')) return next();
  
  try {
    // Générer un sel avec un facteur de coût de 12
    const salt = await bcrypt.genSalt(12);
    // Hacher le mot de passe avec le sel
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Méthode pour comparer un mot de passe avec le mot de passe haché stocké
 * @param {string} candidatePassword - Mot de passe à vérifier
 * @returns {Promise<boolean>} - True si le mot de passe correspond, sinon False
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Méthode pour obtenir le nom complet de l'utilisateur
 * @returns {string} - Nom complet formaté
 */
userSchema.methods.getFullName = function() {
  return `${this.firstName} ${this.lastName}`;
};

/**
 * Méthode pour vérifier si l'utilisateur est un administrateur
 * @returns {boolean} - True si l'utilisateur est admin, sinon False
 */
userSchema.methods.isAdmin = function() {
  return this.role === 'admin';
};

/**
 * Méthode pour vérifier si l'utilisateur est un vendeur
 * @returns {boolean} - True si l'utilisateur est vendeur, sinon False
 */
userSchema.methods.isVendor = function() {
  return this.role === 'vendor';
};

/**
 * Méthode pour vérifier si l'utilisateur est un vendeur vérifié
 * @returns {boolean} - True si l'utilisateur est un vendeur vérifié, sinon False
 */
userSchema.methods.isVerifiedVendor = function() {
  return this.role === 'vendor' && this.isVendorVerified === true;
};

// Créer et exporter le modèle User
const User = mongoose.model('User', userSchema);
module.exports = User;
