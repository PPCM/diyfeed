/**
 * Routes utilisateurs
 * Gère les endpoints liés à la gestion des utilisateurs
 */

const express = require('express');
const router = express.Router();
const { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  changePassword, 
  deleteUser,
  sendVerificationEmail,
  resetUserPassword
} = require('../controllers/user.controller');
const { isAuthenticated, isAdmin } = require('../middlewares/auth.middleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middlewares/validation.middleware');

// Validation pour la mise à jour d'un utilisateur
const updateUserValidation = [
  body('firstName').optional().trim().notEmpty().withMessage('Le prénom ne peut pas être vide'),
  body('lastName').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide'),
  body('company').optional().trim(),
  body('phone').optional().trim(),
  body('address').optional().isObject().withMessage('L\'adresse doit être un objet')
];

// Validation pour le changement de mot de passe
const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Le mot de passe actuel est requis'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/[a-z]/).withMessage('Le mot de passe doit contenir au moins une lettre minuscule')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir au moins une lettre majuscule')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir au moins un chiffre')
];

// Validation pour la réinitialisation du mot de passe par un admin
const resetPasswordValidation = [
  body('newPassword')
    .isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/[a-z]/).withMessage('Le mot de passe doit contenir au moins une lettre minuscule')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir au moins une lettre majuscule')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir au moins un chiffre'),
  body('sendEmail').optional().isBoolean().withMessage('sendEmail doit être un booléen')
];

// Routes
router.get('/', isAuthenticated, isAdmin, getAllUsers);
router.get('/:id', isAuthenticated, getUserById);
router.put('/:id', isAuthenticated, updateUserValidation, validateRequest, updateUser);
router.put('/:id/change-password', isAuthenticated, changePasswordValidation, validateRequest, changePassword);
router.post('/:id/send-verification', isAuthenticated, sendVerificationEmail);
router.post('/:id/reset-password', isAuthenticated, isAdmin, resetPasswordValidation, validateRequest, resetUserPassword);
router.delete('/:id', isAuthenticated, isAdmin, deleteUser);

module.exports = router;
