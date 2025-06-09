/**
 * Middleware d'authentification
 * Gère la vérification de l'authentification et des autorisations
 */

const { ApiError } = require('./error.middleware');
const User = require('../models/user.model');

/**
 * Middleware pour vérifier si l'utilisateur est authentifié
 * @param {Object} req - L'objet requête Express
 * @param {Object} res - L'objet réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {void}
 */
const isAuthenticated = async (req, res, next) => {
  try {
    // Vérifier si une session utilisateur existe
    if (!req.session || !req.session.userId) {
      return next(new ApiError('Accès non autorisé. Veuillez vous connecter.', 401));
    }

    // Récupérer l'utilisateur depuis la base de données
    const user = await User.findById(req.session.userId);
    
    // Vérifier si l'utilisateur existe
    if (!user) {
      // Supprimer la session si l'utilisateur n'existe plus
      req.session.destroy();
      return next(new ApiError('Utilisateur non trouvé.', 404));
    }
    
    // Ajouter l'utilisateur à l'objet requête pour une utilisation ultérieure
    req.user = user;
    req.userId = req.session.userId;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware pour vérifier si l'utilisateur est un administrateur
 * @param {Object} req - L'objet requête Express
 * @param {Object} res - L'objet réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<void>}
 */
const isAdmin = async (req, res, next) => {
  try {
    // D'abord vérifier si l'utilisateur est authentifié
    if (!req.session || !req.session.userId) {
      return next(new ApiError('Accès non autorisé. Veuillez vous connecter.', 401));
    }

    // Récupérer l'utilisateur depuis la base de données
    const user = await User.findById(req.session.userId);
    
    // Vérifier si l'utilisateur existe
    if (!user) {
      return next(new ApiError('Utilisateur non trouvé.', 404));
    }
    
    // Vérifier si l'utilisateur est un administrateur
    if (user.role !== 'admin') {
      return next(new ApiError('Accès refusé. Droits d\'administrateur requis.', 403));
    }
    
    // Ajouter l'utilisateur à l'objet requête pour une utilisation ultérieure
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware pour vérifier si l'utilisateur est le propriétaire de la ressource
 * @param {Function} modelFinder - Fonction pour trouver le modèle et vérifier la propriété
 * @returns {Function} - Middleware Express
 */
const isOwner = (modelFinder) => {
  return async (req, res, next) => {
    try {
      // D'abord vérifier si l'utilisateur est authentifié
      if (!req.session || !req.session.userId) {
        return next(new ApiError('Accès non autorisé. Veuillez vous connecter.', 401));
      }

      // Récupérer l'utilisateur depuis la base de données
      const user = await User.findById(req.session.userId);
      
      // Vérifier si l'utilisateur existe
      if (!user) {
        return next(new ApiError('Utilisateur non trouvé.', 404));
      }

      // Si l'utilisateur est un administrateur, autoriser l'accès
      if (user.role === 'admin') {
        req.user = user;
        return next();
      }

      // Vérifier si l'utilisateur est le propriétaire de la ressource
      const isOwner = await modelFinder(req, user._id);
      
      if (!isOwner) {
        return next(new ApiError('Accès refusé. Vous n\'êtes pas autorisé à accéder à cette ressource.', 403));
      }
      
      // Ajouter l'utilisateur à l'objet requête pour une utilisation ultérieure
      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware pour charger l'utilisateur actuel s'il est authentifié
 * @param {Object} req - L'objet requête Express
 * @param {Object} res - L'objet réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<void>}
 */
const loadUser = async (req, res, next) => {
  try {
    // Vérifier si une session utilisateur existe
    if (req.session && req.session.userId) {
      try {
        // Récupérer l'utilisateur depuis la base de données
        const user = await User.findById(req.session.userId);
        
        // Si l'utilisateur existe, l'ajouter à l'objet requête
        if (user) {
          req.user = user;
          req.userId = user._id;
        } else {
          // L'ID utilisateur existe dans la session mais l'utilisateur n'existe pas dans la base de données
          // Supprimer l'ID de la session pour éviter des recherches inutiles
          req.session.userId = null;
          // Log silencieux au lieu de propager une erreur
          console.log(`Session contient un ID utilisateur invalide: ${req.session.userId}`);
        }
      } catch (userError) {
        // Gérer silencieusement les erreurs de recherche d'utilisateur
        console.log(`Erreur lors de la recherche de l'utilisateur: ${userError.message}`);
        // Ne pas propager l'erreur, simplement continuer sans utilisateur
      }
    }
    
    next();
  } catch (error) {
    // Capturer uniquement les erreurs critiques du middleware lui-même
    console.error(`Erreur critique dans le middleware loadUser: ${error.message}`);
    next(error);
  }
};

module.exports = {
  isAuthenticated,
  protect: isAuthenticated, // Alias pour maintenir la compatibilité avec le code existant
  isAdmin,
  isOwner,
  loadUser,
  restrictTo: (...roles) => {
    return (req, res, next) => {
      // Vérifier si l'utilisateur est authentifié
      if (!req.userId) {
        return next(new ApiError('Accès non autorisé. Veuillez vous connecter.', 401));
      }
      
      // Récupérer l'utilisateur depuis la base de données
      User.findById(req.userId)
        .then(user => {
          if (!user) {
            return next(new ApiError('Utilisateur non trouvé.', 404));
          }
          
          // Vérifier si le rôle de l'utilisateur est autorisé
          if (!roles.includes(user.role)) {
            return next(new ApiError('Vous n\'avez pas les permissions nécessaires pour effectuer cette action.', 403));
          }
          
          // Ajouter l'utilisateur à la requête pour une utilisation ultérieure
          req.user = user;
          next();
        })
        .catch(err => next(new ApiError('Erreur lors de la vérification des permissions.', 500)));
    };
  }
};
