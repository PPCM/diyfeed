/**
 * Routes fichiers
 * Gère les endpoints liés à la gestion des fichiers uploadés
 */

const express = require('express');
const router = express.Router();
const { 
  uploadStlFile, 
  getUserFiles, 
  getAllFiles, 
  getFileById, 
  updateFile, 
  deleteFile 
} = require('../controllers/file.controller');
const { isAuthenticated, isAdmin } = require('../middlewares/auth.middleware');
const { uploadStl, handleMulterError } = require('../middlewares/upload.middleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middlewares/validation.middleware');

// Validation pour la mise à jour d'un fichier
const updateFileValidation = [
  body('description').optional().trim(),
  body('tags').optional().trim(),
  body('isArchived').optional().isBoolean().withMessage('isArchived doit être un booléen')
];

// Routes
router.post('/upload', isAuthenticated, uploadStl.single('file'), handleMulterError, uploadStlFile);
router.get('/me', isAuthenticated, getUserFiles);
router.get('/all', isAuthenticated, isAdmin, getAllFiles);
router.get('/:id', isAuthenticated, getFileById);
router.put('/:id', isAuthenticated, updateFileValidation, validateRequest, updateFile);
router.delete('/:id', isAuthenticated, deleteFile);

module.exports = router;
