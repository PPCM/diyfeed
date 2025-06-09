/**
 * Middleware spécifique pour la gestion des uploads de fichiers pour les boutiques
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { ApiError } = require('./error.middleware');
const crypto = require('crypto');

// Définir les types de fichiers autorisés pour les images
const ALLOWED_IMAGE_TYPES = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
// Taille maximale pour les images (5 MB)
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
// Dossier de destination pour les logos de boutique
const STORE_LOGO_DESTINATION = 'uploads/stores/logos';

/**
 * Génère un nom de fichier unique basé sur le timestamp et un hash aléatoire
 * @param {string} originalname - Nom original du fichier
 * @returns {string} - Nom de fichier unique
 */
const generateUniqueFilename = (originalname) => {
  const timestamp = Date.now();
  const randomHash = crypto.randomBytes(8).toString('hex');
  const extension = path.extname(originalname);
  return `${timestamp}-${randomHash}${extension}`;
};

/**
 * Configure le stockage pour les fichiers uploadés
 * @param {string} destination - Dossier de destination
 * @returns {Object} - Configuration de stockage Multer
 */
const configureStorage = (destination) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      // Créer le dossier de destination s'il n'existe pas
      const uploadPath = path.join(__dirname, '../../', destination);
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      // Générer un nom de fichier unique
      const uniqueFilename = generateUniqueFilename(file.originalname);
      cb(null, uniqueFilename);
    }
  });
};

/**
 * Filtre les fichiers selon leur type MIME
 * @param {Array} allowedTypes - Extensions de fichiers autorisées
 * @returns {Function} - Fonction de filtre
 */
const fileFilter = (allowedTypes) => {
  return (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new ApiError(`Type de fichier non autorisé. Types acceptés: ${allowedTypes.join(', ')}`, 400), false);
    }
  };
};

/**
 * Middleware pour l'upload de logo de boutique
 */
const uploadStoreLogo = multer({
  storage: configureStorage(STORE_LOGO_DESTINATION),
  limits: {
    fileSize: MAX_IMAGE_SIZE
  },
  fileFilter: fileFilter(ALLOWED_IMAGE_TYPES)
}).single('logo');

/**
 * Middleware pour gérer les erreurs Multer
 * @param {Object} err - Erreur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 */
const handleFileUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Fichier trop volumineux',
        details: `La taille maximale autorisée est de ${MAX_IMAGE_SIZE / (1024 * 1024)} MB`
      });
    }
    return res.status(400).json({
      success: false,
      message: 'Erreur lors de l\'upload du fichier',
      details: err.message
    });
  }
  
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details
    });
  }
  
  next(err);
};

/**
 * Wrapper pour gérer les erreurs d'upload de fichier
 * @param {Function} uploadMiddleware - Middleware Multer
 * @returns {Function} - Middleware Express
 */
const handleUpload = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) {
        return handleFileUploadError(err, req, res, next);
      }
      next();
    });
  };
};

// Créer une instance de multer pour les uploads multiples
const upload = multer({
  storage: configureStorage('uploads/stores'),
  limits: {
    fileSize: MAX_IMAGE_SIZE
  },
  fileFilter: fileFilter(ALLOWED_IMAGE_TYPES)
});

module.exports = {
  uploadStoreLogo: handleUpload(uploadStoreLogo),
  STORE_LOGO_DESTINATION,
  // Méthode pour gérer plusieurs champs de fichiers
  fields: (fieldsConfig) => handleUpload(upload.fields(fieldsConfig)),
  // Méthode pour gérer un seul champ de fichier avec plusieurs fichiers
  array: (fieldName, maxCount) => handleUpload(upload.array(fieldName, maxCount)),
  // Méthode pour gérer un seul fichier
  single: (fieldName) => handleUpload(upload.single(fieldName))
};
