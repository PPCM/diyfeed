/**
 * Contrôleur de gestion des boutiques
 * Gère les opérations CRUD pour les boutiques
 */

const path = require('path');
const Store = require('../models/store.model');
const User = require('../models/user.model');
const Product = require('../models/product.model');
const ApiError = require('../utils/apiError');
const fileUpload = require('../utils/fileUpload');
const { uploadToStorage } = fileUpload;

/**
 * Créer une nouvelle boutique
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Middleware suivant
 * @returns {Object} - Boutique créée
 */
const createStore = async (req, res, next) => {
  try {
    // Vérifier si l'utilisateur est connecté
    if (!req.user) {
      return next(new ApiError('Vous devez être connecté pour créer une boutique', 401));
    }

    // Vérifier si l'utilisateur a le rôle vendeur
    if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
      return next(new ApiError('Vous devez avoir un compte vendeur pour créer une boutique', 403));
    }

    // Vérifier si l'utilisateur a déjà atteint le nombre maximum de boutiques (3 par défaut)
    if (req.user.role === 'vendor' && req.user.stores && req.user.stores.length >= 3) {
      return next(new ApiError('Vous avez atteint le nombre maximum de boutiques autorisées', 403));
    }

    // Créer la boutique
    const storeData = {
      ...req.body,
      owner: req.user._id
    };
    
    // Convertir les chaînes JSON en objets JavaScript
    // Cela est nécessaire car FormData convertit les objets en chaînes JSON
    for (const key in storeData) {
      try {
        if (typeof storeData[key] === 'string' && 
            (storeData[key].startsWith('{') || storeData[key].startsWith('[')))
        {
          storeData[key] = JSON.parse(storeData[key]);
        }
      } catch (e) {
        // Continuer même en cas d'erreur d'analyse
      }
    }
    
    // S'assurer que specialties est toujours un tableau
    if (!storeData.specialties || !Array.isArray(storeData.specialties)) {
      storeData.specialties = [];
    }
    
    
    // Générer un slug si non présent
    if (!storeData.slug && storeData.name) {
      storeData.slug = Store.generateSlug(storeData.name);
    }

    // Gérer le téléchargement du logo si présent
    if (req.files && req.files.logo) {
      const logoPath = await uploadToStorage(req.files.logo, 'stores/logos');
      storeData.logo = logoPath;
    }

    // Gérer le téléchargement de l'image de couverture si présente
    if (req.files && req.files.coverImage) {
      const coverPath = await uploadToStorage(req.files.coverImage, 'stores/covers');
      storeData.coverImage = coverPath;
    }

    // Créer la boutique dans la base de données
    const store = await Store.create(storeData);

    // Ajouter la référence de la boutique à l'utilisateur
    await User.findByIdAndUpdate(
      req.user._id,
      { $push: { stores: store._id } }
    );

    res.status(201).json({
      success: true,
      data: store
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtenir toutes les boutiques
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Middleware suivant
 * @returns {Object} - Liste des boutiques
 */
const getAllStores = async (req, res, next) => {
  try {
    // Paramètres de pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Filtres
    const filters = { isActive: true };
    
    // Filtre par nom de boutique
    if (req.query.name) {
      filters.name = { $regex: req.query.name, $options: 'i' };
    }

    // Filtre par spécialités
    if (req.query.specialty) {
      filters.specialties = { $in: [req.query.specialty] };
    }

    // Filtre par pays
    if (req.query.country) {
      filters['address.country'] = req.query.country;
    }

    // Filtre par ville
    if (req.query.city) {
      filters['address.city'] = { $regex: req.query.city, $options: 'i' };
    }

    // Filtre par note minimale
    if (req.query.minRating) {
      filters['rating.average'] = { $gte: parseFloat(req.query.minRating) };
    }

    // Exécuter la requête avec pagination
    const stores = await Store.find(filters)
      .populate('owner', 'firstName lastName email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Compter le nombre total de boutiques correspondant aux filtres
    const total = await Store.countDocuments(filters);

    res.status(200).json({
      success: true,
      count: stores.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: stores
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtenir une boutique par son ID ou son slug
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Middleware suivant
 * @returns {Object} - Boutique trouvée
 */
const getStore = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let store;

    // Vérifier si l'identifiant est un ObjectId ou un slug
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);

    if (isObjectId) {
      store = await Store.findById(idOrSlug).populate('owner', 'firstName lastName email');
    } else {
      store = await Store.findOne({ slug: idOrSlug }).populate('owner', 'firstName lastName email');
    }

    if (!store) {
      // Utiliser le middleware notFound pour une gestion plus silencieuse des erreurs 404
      return res.notFound('Boutique non trouvée');
    }

    // Récupérer les produits associés à cette boutique
    const products = await Product.find({ store: store._id, isApproved: true }).limit(10);

    res.status(200).json({
      success: true,
      data: {
        ...store.toObject(),
        products
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour une boutique
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Middleware suivant
 * @returns {Object} - Boutique mise à jour
 */
const updateStore = async (req, res, next) => {
  try {
    const { id } = req.params;
    const store = await Store.findById(id);

    if (!store) {
      // Utiliser le middleware notFound pour une gestion plus silencieuse des erreurs 404
      return res.notFound('Boutique non trouvée');
    }

    // Vérifier si l'utilisateur est le propriétaire ou un admin
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError('Vous n\'êtes pas autorisé à modifier cette boutique', 403));
    }

    // Préparer les données de mise à jour
    const updateData = { ...req.body };
    
    // Convertir les chaînes JSON en objets JavaScript
    // Cela est nécessaire car FormData convertit les objets en chaînes JSON
    for (const key in updateData) {
      try {
        if (typeof updateData[key] === 'string' && 
            (updateData[key].startsWith('{') || updateData[key].startsWith('[')))
        {
          updateData[key] = JSON.parse(updateData[key]);
        }
      } catch (e) {
        // Continuer même en cas d'erreur d'analyse
      }
    }
    
    // S'assurer que specialties est toujours un tableau
    if (!updateData.specialties || !Array.isArray(updateData.specialties)) {
      updateData.specialties = [];
    }
    
    // S'assurer que businessHours est toujours un tableau si présent
    if (updateData.businessHours && !Array.isArray(updateData.businessHours)) {
      try {
        // Si c'est un objet avec des jours, le convertir en tableau
        const businessHoursArray = [];
        for (const day in updateData.businessHours) {
          if (updateData.businessHours[day] && typeof updateData.businessHours[day] === 'object') {
            businessHoursArray.push({
              day: day,
              open: updateData.businessHours[day].open || '',
              close: updateData.businessHours[day].close || ''
            });
          }
        }
        updateData.businessHours = businessHoursArray;
      } catch (e) {
        updateData.businessHours = [];
      }
    }

    // Gérer le téléchargement ou la suppression du logo
    if (req.body.logo === 'REMOVE') {
      // L'utilisateur souhaite supprimer le logo actuel
      try {
        // Récupérer l'ancien logo avant la mise à jour
        const store = await Store.findById(id);
        const oldLogoPath = store?.logo;
        
        // Supprimer le fichier physique du logo si c'est un chemin local
        if (oldLogoPath && !oldLogoPath.startsWith('http')) {
          const fullPath = path.join(__dirname, '..', '..', 'public', oldLogoPath);
          await fileUpload.deleteFile(fullPath);
        }
        
        // Mettre à null le champ logo dans la base de données
        updateData.logo = null;
        
        console.log(`Logo supprimé pour la boutique ${id}`);
      } catch (error) {
        console.error(`Erreur lors de la suppression du logo: ${error.message}`);
        // On continue malgré l'erreur pour ne pas bloquer la mise à jour de la boutique
      }
    } else if (req.files && req.files.logo) {
      try {
        // Récupérer l'ancien logo avant la mise à jour
        const store = await Store.findById(id);
        const oldLogoPath = store?.logo;
        
        // Uploader le nouveau logo, on utilise simplement 'logo' comme indicateur
        const logoPath = await uploadToStorage(req.files.logo[0], 'logo');
        updateData.logo = logoPath;
        
        // Supprimer l'ancien logo s'il existe et n'est pas une URL externe
        if (oldLogoPath && !oldLogoPath.startsWith('http')) {
          const fullPath = path.join(__dirname, '..', '..', 'public', oldLogoPath);
          await fileUpload.deleteFile(fullPath);
        }
      } catch (error) {
        next(new ApiError(`Erreur lors de l'upload du logo: ${error.message}`, 400));
        return;
      }
    }

    // Gérer le téléchargement de l'image de couverture si présente
    if (req.files && req.files.coverImage) {
      try {
        const coverPath = await uploadToStorage(req.files.coverImage[0], 'stores/covers');
        updateData.coverImage = coverPath;
      } catch (error) {
        next(new ApiError(`Erreur lors de l'upload de l'image de couverture: ${error.message}`, 400));
        return;
      }
    }

    // Mettre à jour la boutique
    const updatedStore = await Store.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    // Boutique mise à jour avec succès

    res.status(200).json({
      success: true,
      data: updatedStore
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprimer une boutique
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Middleware suivant
 * @returns {Object} - Message de confirmation
 */
const deleteStore = async (req, res, next) => {
  try {
    const { id } = req.params;
    const store = await Store.findById(id);

    if (!store) {
      // Utiliser le middleware notFound pour une gestion plus silencieuse des erreurs 404
      return res.notFound('Boutique non trouvée');
    }

    // Vérifier si l'utilisateur est le propriétaire ou un admin
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError('Vous n\'êtes pas autorisé à supprimer cette boutique', 403));
    }

    // Vérifier s'il y a des produits associés à cette boutique
    const productsCount = await Product.countDocuments({ store: id });
    
    if (productsCount > 0) {
      return next(new ApiError('Cette boutique contient des produits. Veuillez d\'abord supprimer tous les produits.', 400));
    }

    // Supprimer la boutique
    await Store.findByIdAndDelete(id);

    // Retirer la référence de la boutique de l'utilisateur
    await User.findByIdAndUpdate(
      store.owner,
      { $pull: { stores: id } }
    );

    res.status(200).json({
      success: true,
      message: 'Boutique supprimée avec succès'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtenir les boutiques de l'utilisateur connecté
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Middleware suivant
 * @returns {Object} - Liste des boutiques de l'utilisateur
 */
const getMyStores = async (req, res, next) => {
  try {
    // Vérifier si l'utilisateur est connecté
    if (!req.user) {
      return next(new ApiError('Vous devez être connecté pour accéder à vos boutiques', 401));
    }

    // Récupérer les boutiques de l'utilisateur
    const stores = await Store.find({ owner: req.user._id });

    res.status(200).json({
      success: true,
      count: stores.length,
      data: stores
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Vérifier une boutique (admin uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Middleware suivant
 * @returns {Object} - Boutique vérifiée
 */
const verifyStore = async (req, res, next) => {
  try {
    // Vérifier si l'utilisateur est un admin
    if (req.user.role !== 'admin') {
      return next(new ApiError('Seuls les administrateurs peuvent vérifier les boutiques', 403));
    }

    const { id } = req.params;
    const { isVerified } = req.body;

    // Mettre à jour le statut de vérification de la boutique
    const store = await Store.findByIdAndUpdate(
      id,
      { isVerified },
      { new: true }
    );

    if (!store) {
      // Utiliser le middleware notFound pour une gestion plus silencieuse des erreurs 404
      return res.notFound('Boutique non trouvée');
    }

    res.status(200).json({
      success: true,
      data: store
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStore,
  getAllStores,
  getStore,
  updateStore,
  deleteStore,
  getMyStores,
  verifyStore
};
