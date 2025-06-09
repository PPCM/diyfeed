/**
 * Classe pour créer des erreurs API personnalisées avec statut HTTP
 */
class ApiError extends Error {
  /**
   * Crée une nouvelle instance d'ApiError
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

module.exports = ApiError;
