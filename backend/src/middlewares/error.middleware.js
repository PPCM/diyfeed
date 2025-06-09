/**
 * Middleware de gestion des erreurs
 * Centralise la gestion des erreurs pour l'application
 */

/**
 * Middleware pour capturer et formater les erreurs
 * @param {Error} err - L'erreur capturée
 * @param {Object} req - L'objet requête Express
 * @param {Object} res - L'objet réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Object} - Réponse JSON formatée avec les détails de l'erreur
 */
const errorHandler = (err, req, res, next) => {
  // Vérifier si la réponse a déjà été envoyée
  if (res.headersSent) {
    console.warn('Headers déjà envoyés, impossible de renvoyer une réponse d\'erreur');
    return next(err);
  }

  // Logger l'erreur
  console.error('Erreur:', err);

  let statusCode = err.statusCode || 500;
  let errorMessage = err.message || 'Erreur serveur interne';
  let errorDetails = err.details || null;

  // Erreurs de validation Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorMessage = 'Erreur de validation';
    errorDetails = Object.values(err.errors).map(error => error.message);
  }

  // Erreurs de duplication MongoDB
  else if (err.code === 11000) {
    statusCode = 409;
    errorMessage = 'Conflit de données';
    const field = Object.keys(err.keyValue)[0];
    errorDetails = `La valeur '${err.keyValue[field]}' pour le champ '${field}' existe déjà`;
  }
  // Erreurs de fichier
  else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    errorMessage = 'Fichier trop volumineux';
    errorDetails = 'La taille du fichier dépasse la limite autorisée';
  }

  // Préparer la réponse
  const errorResponse = {
    success: false,
    error: errorMessage,
    details: errorDetails
  };

  // En développement, ajouter la stack trace
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  // Envoyer la réponse d'erreur
  try {
    res.status(statusCode).json(errorResponse);
  } catch (responseError) {
    console.error('Erreur lors de l\'envoi de la réponse d\'erreur:', responseError);
    // Si on ne peut pas envoyer la réponse, on passe au middleware suivant
    next(responseError);
  }
};

/**
 * Classe pour créer des erreurs API personnalisées avec statut HTTP
 */
class ApiError extends Error {
  /**
   * Crée une nouvelle erreur API
   * @param {string} message - Message d'erreur
   * @param {number} statusCode - Code de statut HTTP
   * @param {any} details - Détails supplémentaires de l'erreur
   */
  constructor(message, statusCode, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Middleware pour capturer les routes non trouvées
 * @param {Object} req - L'objet requête Express
 * @param {Object} res - L'objet réponse Express
 * @param {Function} next - Fonction middleware suivante
 */
const notFound = (req, res, next) => {
  const error = new ApiError(`Route non trouvée - ${req.originalUrl}`, 404);
  next(error);
};

module.exports = {
  errorHandler,
  ApiError,
  notFound
};
