/**
 * Utilitaires pour la gestion des fichiers uploadés
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ApiError = require('./apiError');

/**
 * Supprime un fichier du système de fichiers
 * @param {string} filePath - Chemin complet du fichier à supprimer
 * @returns {Promise<boolean>} - True si le fichier a été supprimé avec succès
 */
const deleteFile = async (filePath) => {
  try {
    if (!filePath) return false;
    
    // Vérifier si le fichier existe
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
};

/**
 * Convertit un chemin relatif en URL accessible
 * @param {string} filePath - Chemin relatif du fichier
 * @returns {string} - URL complète du fichier
 */
const getFileUrl = (filePath) => {
  if (!filePath) return null;
  
  // Remplacer les backslashes par des slashes pour les chemins Windows
  const normalizedPath = filePath.replace(/\\/g, '/');
  
  // Construire l'URL en fonction de l'environnement
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? process.env.API_URL || 'https://api.diyfeed.com'
    : process.env.API_URL || 'http://localhost:5000';
    
  return `${baseUrl}/${normalizedPath}`;
};

/**
 * Valide un fichier selon sa taille et son type
 * @param {Object} file - Objet fichier de Multer
 * @param {Array} allowedTypes - Types de fichiers autorisés
 * @param {number} maxSize - Taille maximale en octets
 * @throws {ApiError} - Erreur si le fichier n'est pas valide
 */
const validateFile = (file, allowedTypes, maxSize) => {
  if (!file) {
    throw new ApiError('Aucun fichier fourni', 400);
  }
  
  // Vérifier le type de fichier
  const fileExtension = path.extname(file.originalname).toLowerCase();
  if (allowedTypes && !allowedTypes.includes(fileExtension)) {
    throw new ApiError(`Type de fichier non autorisé. Types acceptés: ${allowedTypes.join(', ')}`, 400);
  }
  
  // Vérifier la taille du fichier
  if (maxSize && file.size > maxSize) {
    const maxSizeMB = Math.round(maxSize / (1024 * 1024) * 10) / 10;
    throw new ApiError(`Fichier trop volumineux. Taille maximale: ${maxSizeMB} MB`, 400);
  }
  
  return true;
};

/**
 * Sauvegarde un fichier uploadé dans le stockage public et retourne son chemin relatif.
 * @param {Object} fileObject - L'objet fichier de Multer (ex: req.files.logo[0]).
 * @param {string} destinationSubfolder - Le sous-dossier de destination dans public/uploads (ex: 'stores/logos').
 * @returns {Promise<string>} - Chemin relatif public du fichier sauvegardé (ex: 'uploads/stores/logos/filename.png').
 * @throws {ApiError} - Si l'upload échoue.
 */
const uploadToStorage = async (fileObject, destinationSubfolder) => {
  if (!fileObject || !fileObject.path) {
    throw new ApiError('Aucun fichier valide fourni pour l\'upload.', 400);
  }
  
  // Déterminer si c'est un logo de magasin
  const isStoreLogo = destinationSubfolder === 'logo' || destinationSubfolder === 'stores/logos';

  try {
    // Obtenir le nom du fichier depuis le chemin
    const filename = path.basename(fileObject.path);
    
    // Créer un nom de fichier unique avec extension
    const uniqueSuffix = crypto.randomBytes(8).toString('hex') + Date.now();
    
    // S'assurer que l'extension commence par un point
    let extension = path.extname(filename);
    if (!extension && fileObject.mimetype) {
      // Si l'extension est manquante mais que le mimetype est disponible
      const mimeExtension = fileObject.mimetype.split('/')[1];
      if (mimeExtension) {
        extension = `.${mimeExtension}`;
      }
    }
    if (extension && !extension.startsWith('.')) {
      extension = `.${extension}`;
    }
    
    const uniqueFilename = `${uniqueSuffix}${extension}`;
    
    let baseDir, destinationDir, relativePath;
    
    // Logos de boutiques vont dans /public/logo/
    if (isStoreLogo) {
      // Chemin absolu depuis la racine du projet (au lieu de src/)
      baseDir = path.join(__dirname, '..', '..', 'public', 'logo');
      destinationDir = baseDir;
      relativePath = `logo/${uniqueFilename}`;
    } 
    // Autres fichiers vont dans /public/uploads/destinationSubfolder
    else {
      baseDir = path.join(__dirname, '..', '..', 'public', 'uploads');
      destinationDir = path.join(baseDir, destinationSubfolder);
      relativePath = `uploads/${destinationSubfolder}/${uniqueFilename}`.replace(/\\/g, '/');
    }
    
    // Créer le dossier de destination s'il n'existe pas
    if (!fs.existsSync(destinationDir)) {
      fs.mkdirSync(destinationDir, { recursive: true });
    }
    
    const destPath = path.join(destinationDir, uniqueFilename);
    
    // Vérifier que le fichier source existe
    try {
      await fs.promises.access(fileObject.path, fs.constants.F_OK);
    } catch (err) {
      throw new ApiError(`Fichier source introuvable: ${fileObject.path}`, 500);
    }
    
    // Créer le dossier de destination s'il n'existe pas (double vérification)
    try {
      await fs.promises.access(destinationDir, fs.constants.F_OK);
    } catch (err) {
      try {
        fs.mkdirSync(destinationDir, { recursive: true });
      } catch (mkdirErr) {
        throw new ApiError(`Impossible de créer le dossier de destination: ${destinationDir}`, 500);
      }
    }
    
    // Copier le fichier du dossier temporaire vers la destination finale
    try {
      await fs.promises.copyFile(fileObject.path, destPath);
      
      // Vérifier que le fichier a bien été copié
      try {
        await fs.promises.access(destPath, fs.constants.F_OK);
        
        // Supprimer le fichier temporaire après une copie réussie
        try {
          await fs.promises.unlink(fileObject.path);
        } catch (unlinkErr) {
          // On continue même si la suppression échoue
          console.warn(`Avertissement: Impossible de supprimer le fichier temporaire: ${fileObject.path}`);
        }
      } catch (err) {
        throw new Error(`Fichier destination introuvable après copie: ${destPath}`);
      }
    } catch (copyErr) {
      throw new ApiError(`Échec de la copie du fichier: ${copyErr.message}`, 500);
    }
    return relativePath;
    
  } catch (error) {
    throw new ApiError('Erreur serveur lors de la sauvegarde du fichier.', 500);
  }
};

module.exports = {
  deleteFile,
  getFileUrl,
  validateFile,
  uploadToStorage
};
