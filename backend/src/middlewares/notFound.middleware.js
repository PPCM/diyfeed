/**
 * Middleware pour gérer les erreurs 404 de manière plus silencieuse
 * Permet de réduire le bruit dans les logs pour les ressources non trouvées
 */

const notFoundHandler = (req, res, next) => {
  // Attacher une méthode notFound à l'objet response
  res.notFound = (message = 'Ressource non trouvée') => {
    return res.status(404).json({
      success: false,
      message
    });
  };
  
  next();
};

module.exports = notFoundHandler;
