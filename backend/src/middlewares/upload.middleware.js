/**
 * Middleware de gestion des uploads de fichiers
 * Configure Multer pour gérer les uploads de fichiers STL et autres
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { ApiError } = require('./error.middleware');
const crypto = require('crypto');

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
 * @param {Array} allowedMimeTypes - Types MIME autorisés
 * @returns {Function} - Fonction de filtre
 */
const fileFilter = (allowedMimeTypes) => {
  return (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ApiError(`Type de fichier non supporté. Types acceptés: ${allowedMimeTypes.join(', ')}`, 400), false);
    }
  };
};

/**
 * Middleware pour l'upload de fichiers STL
 */
const uploadStl = multer({
  storage: configureStorage('uploads/stl'),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024 // 50MB par défaut
  },
  fileFilter: fileFilter(['application/vnd.ms-pki.stl', 'application/octet-stream', 'application/sla'])
});

/**
 * Middleware pour l'upload d'images
 */
const uploadImage = multer({
  storage: configureStorage('uploads/images'),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter(['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
});

/**
 * Middleware pour l'upload de documents
 */
const uploadDocument = multer({
  storage: configureStorage('uploads/documents'),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: fileFilter(['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
});

/**
 * Middleware pour gérer les erreurs Multer
 * @param {Object} err - Erreur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 */
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new ApiError('Fichier trop volumineux', 400));
    }
    return next(new ApiError(`Erreur d'upload: ${err.message}`, 400));
  }
  next(err);
};

module.exports = {
  uploadStl,
  uploadImage,
  uploadDocument,
  handleMulterError
};
