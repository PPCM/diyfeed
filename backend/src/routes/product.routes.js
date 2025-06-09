/**
 * Routes produits/services
 * Gère les endpoints liés à la gestion des services d'impression 3D
 */

const express = require('express');
const router = express.Router();
const { 
  createProduct, 
  getAllProducts, 
  getProductById, 
  updateProduct, 
  deleteProduct, 
  calculatePrice 
} = require('../controllers/product.controller');
const { isAuthenticated, isAdmin } = require('../middlewares/auth.middleware');
const { uploadImage } = require('../middlewares/upload.middleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middlewares/validation.middleware');

// Validation pour la création/mise à jour d'un produit
const productValidation = [
  body('name').trim().notEmpty().withMessage('Le nom du produit est requis'),
  body('description').trim().notEmpty().withMessage('La description est requise'),
  body('category')
    .isIn(['impression', 'finition', 'conception', 'autre'])
    .withMessage('Catégorie invalide'),
  body('basePrice')
    .isNumeric().withMessage('Le prix de base doit être un nombre')
    .custom(value => value >= 0).withMessage('Le prix ne peut pas être négatif'),
  body('priceUnit')
    .optional()
    .isIn(['cm3', 'cm2', 'unité', 'heure'])
    .withMessage('Unité de prix invalide'),
  body('minOrderQuantity')
    .optional()
    .isInt({ min: 1 }).withMessage('La quantité minimale doit être au moins 1'),
  body('leadTimeMin')
    .optional()
    .isInt({ min: 1 }).withMessage('Le délai minimum doit être au moins 1 jour'),
  body('leadTimeMax')
    .optional()
    .isInt({ min: 1 }).withMessage('Le délai maximum doit être au moins 1 jour')
    .custom((value, { req }) => {
      return parseInt(value) >= parseInt(req.body.leadTimeMin || 1);
    }).withMessage('Le délai maximum doit être supérieur ou égal au délai minimum')
];

// Validation pour le calcul de prix
const priceCalculationValidation = [
  body('materialName').notEmpty().withMessage('Le matériau est requis'),
  body('quantity')
    .isNumeric().withMessage('La quantité doit être un nombre')
    .custom(value => value > 0).withMessage('La quantité doit être positive')
];

// Routes
router.post('/', isAuthenticated, isAdmin, uploadImage.single('image'), productValidation, validateRequest, createProduct);
router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.put('/:id', isAuthenticated, isAdmin, uploadImage.single('image'), productValidation, validateRequest, updateProduct);
router.delete('/:id', isAuthenticated, isAdmin, deleteProduct);
router.post('/:id/calculate-price', priceCalculationValidation, validateRequest, calculatePrice);

module.exports = router;
