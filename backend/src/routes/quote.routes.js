/**
 * Routes devis
 * Gère les endpoints liés à la gestion des devis
 */

const express = require('express');
const router = express.Router();
const { 
  createQuote, 
  getUserQuotes, 
  getAllQuotes, 
  getQuoteById, 
  updateQuote, 
  acceptQuote, 
  rejectQuote 
} = require('../controllers/quote.controller');
const { isAuthenticated, isAdmin } = require('../middlewares/auth.middleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middlewares/validation.middleware');

// Validation pour la création d'un devis
const createQuoteValidation = [
  body('files').isArray().withMessage('Les fichiers doivent être un tableau'),
  body('files.*.fileId').notEmpty().withMessage('L\'ID du fichier est requis'),
  body('files.*.quantity')
    .isInt({ min: 1 }).withMessage('La quantité doit être au moins 1'),
  body('products').isArray().withMessage('Les produits doivent être un tableau'),
  body('products.*.productId').notEmpty().withMessage('L\'ID du produit est requis'),
  body('products.*.material').notEmpty().withMessage('Le matériau est requis'),
  body('products.*.quantity')
    .isInt({ min: 1 }).withMessage('La quantité doit être au moins 1')
];

// Validation pour la mise à jour d'un devis (admin)
const updateQuoteValidation = [
  body('status')
    .optional()
    .isIn(['draft', 'pending', 'approved', 'rejected', 'expired'])
    .withMessage('Statut invalide'),
  body('adminNotes').optional().trim(),
  body('shippingCost')
    .optional()
    .isNumeric().withMessage('Les frais d\'expédition doivent être un nombre')
    .custom(value => value >= 0).withMessage('Les frais d\'expédition ne peuvent pas être négatifs'),
  body('validUntil')
    .optional()
    .isISO8601().withMessage('La date de validité doit être au format ISO 8601')
];

// Validation pour le rejet d'un devis
const rejectQuoteValidation = [
  body('reason').notEmpty().withMessage('La raison du rejet est requise')
];

// Routes
router.post('/', isAuthenticated, createQuoteValidation, validateRequest, createQuote);
router.get('/me', isAuthenticated, getUserQuotes);
router.get('/all', isAuthenticated, isAdmin, getAllQuotes);
router.get('/:id', isAuthenticated, getQuoteById);
router.put('/:id', isAuthenticated, isAdmin, updateQuoteValidation, validateRequest, updateQuote);
router.post('/:id/accept', isAuthenticated, acceptQuote);
router.post('/:id/reject', isAuthenticated, rejectQuoteValidation, validateRequest, rejectQuote);

module.exports = router;
