/**
 * Routes d'authentification
 * Gère les endpoints liés à l'authentification des utilisateurs
 */

const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  logout, 
  verifyEmail, 
  forgotPassword, 
  resetPassword, 
  getCurrentUser 
} = require('../controllers/auth.controller');
const { isAuthenticated, loadUser } = require('../middlewares/auth.middleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middlewares/validation.middleware');

// Validation pour l'inscription
const registerValidation = [
  body('firstName').trim().notEmpty().withMessage('Le prénom est requis'),
  body('lastName').trim().notEmpty().withMessage('Le nom est requis'),
  body('email').isEmail().withMessage('Email invalide').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/[a-z]/).withMessage('Le mot de passe doit contenir au moins une lettre minuscule')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir au moins une lettre majuscule')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir au moins un chiffre')
];

// Validation pour la connexion
const loginValidation = [
  body('email').isEmail().withMessage('Email invalide').normalizeEmail(),
  body('password').notEmpty().withMessage('Le mot de passe est requis')
];

// Validation pour la réinitialisation du mot de passe
const resetPasswordValidation = [
  body('token').notEmpty().withMessage('Le token est requis'),
  body('password')
    .isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/[a-z]/).withMessage('Le mot de passe doit contenir au moins une lettre minuscule')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir au moins une lettre majuscule')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir au moins un chiffre')
];

// Routes
router.post('/register', registerValidation, validateRequest, register);
router.post('/login', loginValidation, validateRequest, login);
router.post('/logout', isAuthenticated, logout);
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', body('email').isEmail().withMessage('Email invalide'), validateRequest, forgotPassword);
router.post('/reset-password', resetPasswordValidation, validateRequest, resetPassword);
router.get('/me', loadUser, getCurrentUser);

module.exports = router;
