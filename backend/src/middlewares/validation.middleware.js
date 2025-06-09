/**
 * Middleware de validation des requêtes
 * Utilise express-validator pour valider les données des requêtes
 */

const { validationResult } = require('express-validator');
const { ApiError } = require('./error.middleware');

/**
 * Middleware pour valider les requêtes avec express-validator
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {void}
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    return next(new ApiError('Erreur de validation', 400, errorMessages));
  }
  next();
};

module.exports = {
  validateRequest
};
