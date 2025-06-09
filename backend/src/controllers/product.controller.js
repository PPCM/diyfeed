/**
 * Contrôleur de gestion des produits/services
 * Gère les opérations CRUD sur les services d'impression 3D
 */

const Product = require('../models/product.model');
const { ApiError } = require('../middlewares/error.middleware');
const fs = require('fs');
const path = require('path');

/**
 * Créer un nouveau produit/service
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du produit créé
 */
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      category,
      materials,
      finishings,
      basePrice,
      priceUnit,
      minOrderQuantity,
      leadTimeMin,
      leadTimeMax,
      technicalSpecs
    } = req.body;

    // Traiter l'image si elle est fournie
    let imageUrl = '/uploads/products/default.jpg';
    if (req.file) {
      imageUrl = `/uploads/products/${req.file.filename}`;
    }

    // Créer le nouveau produit
    const product = new Product({
      name,
      description,
      category,
      imageUrl,
      materials: JSON.parse(materials || '[]'),
      finishings: JSON.parse(finishings || '[]'),
      basePrice,
      priceUnit,
      minOrderQuantity,
      leadTimeMin,
      leadTimeMax,
      technicalSpecs: JSON.parse(technicalSpecs || '{}')
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      product
    });
  } catch (error) {
    // Supprimer l'image uploadée en cas d'erreur
    if (req.file) {
      const filePath = path.join(__dirname, '../../', req.file.path);
      fs.unlink(filePath, (err) => {
        if (err) console.error('Erreur lors de la suppression du fichier:', err);
      });
    }
    next(error);
  }
};

/**
 * Récupérer tous les produits/services
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec la liste des produits
 */
const getAllProducts = async (req, res, next) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Filtres
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Récupérer les produits avec pagination
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Compter le nombre total de produits pour la pagination
    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      products
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer un produit/service par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du produit
 */
const getProductById = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);

    if (!product) {
      return next(new ApiError('Produit non trouvé', 404));
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour un produit/service
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du produit mis à jour
 */
const updateProduct = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);

    if (!product) {
      return next(new ApiError('Produit non trouvé', 404));
    }

    // Champs à mettre à jour
    const {
      name,
      description,
      category,
      materials,
      finishings,
      basePrice,
      priceUnit,
      minOrderQuantity,
      leadTimeMin,
      leadTimeMax,
      technicalSpecs,
      isActive
    } = req.body;

    // Mettre à jour les champs
    if (name) product.name = name;
    if (description) product.description = description;
    if (category) product.category = category;
    if (materials) product.materials = JSON.parse(materials);
    if (finishings) product.finishings = JSON.parse(finishings);
    if (basePrice) product.basePrice = basePrice;
    if (priceUnit) product.priceUnit = priceUnit;
    if (minOrderQuantity) product.minOrderQuantity = minOrderQuantity;
    if (leadTimeMin) product.leadTimeMin = leadTimeMin;
    if (leadTimeMax) product.leadTimeMax = leadTimeMax;
    if (technicalSpecs) product.technicalSpecs = JSON.parse(technicalSpecs);
    if (isActive !== undefined) product.isActive = isActive === 'true';

    // Traiter l'image si elle est fournie
    if (req.file) {
      // Supprimer l'ancienne image si elle n'est pas l'image par défaut
      if (product.imageUrl !== '/uploads/products/default.jpg') {
        const oldImagePath = path.join(__dirname, '../../', product.imageUrl);
        fs.unlink(oldImagePath, (err) => {
          if (err) console.error('Erreur lors de la suppression de l\'ancienne image:', err);
        });
      }
      product.imageUrl = `/uploads/products/${req.file.filename}`;
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Produit mis à jour avec succès',
      product
    });
  } catch (error) {
    // Supprimer l'image uploadée en cas d'erreur
    if (req.file) {
      const filePath = path.join(__dirname, '../../', req.file.path);
      fs.unlink(filePath, (err) => {
        if (err) console.error('Erreur lors de la suppression du fichier:', err);
      });
    }
    next(error);
  }
};

/**
 * Supprimer un produit/service
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant la suppression
 */
const deleteProduct = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);

    if (!product) {
      return next(new ApiError('Produit non trouvé', 404));
    }

    // Supprimer l'image associée si elle n'est pas l'image par défaut
    if (product.imageUrl !== '/uploads/products/default.jpg') {
      const imagePath = path.join(__dirname, '../../', product.imageUrl);
      fs.unlink(imagePath, (err) => {
        if (err) console.error('Erreur lors de la suppression de l\'image:', err);
      });
    }

    await Product.findByIdAndDelete(productId);

    res.status(200).json({
      success: true,
      message: 'Produit supprimé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Calculer le prix d'un produit en fonction des paramètres
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec le prix calculé
 */
const calculatePrice = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const { materialName, finishingName, quantity } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return next(new ApiError('Produit non trouvé', 404));
    }

    // Calculer le prix
    const price = product.calculatePrice({
      materialName,
      finishingName,
      quantity: parseFloat(quantity)
    });

    // Estimer le délai de livraison
    const leadTime = product.estimateLeadTime({
      quantity: parseFloat(quantity)
    });

    res.status(200).json({
      success: true,
      price,
      leadTime,
      currency: 'EUR',
      priceUnit: product.priceUnit
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  calculatePrice
};
