/**
 * Contrôleur de gestion des fichiers
 * Gère l'upload, la récupération et la suppression des fichiers STL et autres
 */

const File = require('../models/file.model');
const { ApiError } = require('../middlewares/error.middleware');
const fs = require('fs');
const path = require('path');
const { analyzeStlFile } = require('../utils/stl.util');

/**
 * Uploader un fichier STL
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du fichier uploadé
 */
const uploadStlFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ApiError('Aucun fichier n\'a été uploadé', 400));
    }

    const { originalname, filename, path: filePath, mimetype, size } = req.file;
    const extension = path.extname(originalname).toLowerCase();
    
    // Vérifier si c'est un fichier STL
    const isStl = extension === '.stl';
    
    // Analyser le fichier STL pour obtenir des informations
    let stlInfo = null;
    if (isStl) {
      try {
        stlInfo = await analyzeStlFile(filePath);
      } catch (error) {
        console.error('Erreur lors de l\'analyse du fichier STL:', error);
      }
    }

    // Créer l'entrée de fichier dans la base de données
    const file = new File({
      filename,
      originalName: originalname,
      path: filePath.replace(/^.*[\\\/]/, 'uploads/stl/'), // Normaliser le chemin
      mimetype,
      size,
      extension,
      user: req.user._id,
      isStl,
      stlInfo,
      description: req.body.description || '',
      tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : []
    });

    await file.save();

    res.status(201).json({
      success: true,
      message: 'Fichier uploadé avec succès',
      file: {
        _id: file._id,
        filename: file.filename,
        originalName: file.originalName,
        path: file.path,
        size: file.getFormattedSize(),
        isStl: file.isStl,
        stlInfo: file.stlInfo,
        createdAt: file.createdAt
      }
    });
  } catch (error) {
    // Supprimer le fichier en cas d'erreur
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Erreur lors de la suppression du fichier:', err);
      });
    }
    next(error);
  }
};

/**
 * Récupérer tous les fichiers d'un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec la liste des fichiers
 */
const getUserFiles = async (req, res, next) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Filtres
    const filter = { user: req.user._id };
    if (req.query.isStl !== undefined) filter.isStl = req.query.isStl === 'true';
    if (req.query.isArchived !== undefined) filter.isArchived = req.query.isArchived === 'true';
    if (req.query.search) {
      filter.$or = [
        { originalName: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { tags: { $in: [new RegExp(req.query.search, 'i')] } }
      ];
    }

    // Récupérer les fichiers avec pagination
    const files = await File.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Compter le nombre total de fichiers pour la pagination
    const total = await File.countDocuments(filter);

    // Formater la taille des fichiers
    const formattedFiles = files.map(file => ({
      _id: file._id,
      filename: file.filename,
      originalName: file.originalName,
      path: file.path,
      size: file.getFormattedSize(),
      isStl: file.isStl,
      stlInfo: file.stlInfo,
      isArchived: file.isArchived,
      tags: file.tags,
      description: file.description,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt
    }));

    res.status(200).json({
      success: true,
      count: files.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      files: formattedFiles
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer tous les fichiers (admin uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec la liste des fichiers
 */
const getAllFiles = async (req, res, next) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Filtres
    const filter = {};
    if (req.query.userId) filter.user = req.query.userId;
    if (req.query.isStl !== undefined) filter.isStl = req.query.isStl === 'true';
    if (req.query.isArchived !== undefined) filter.isArchived = req.query.isArchived === 'true';
    if (req.query.search) {
      filter.$or = [
        { originalName: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { tags: { $in: [new RegExp(req.query.search, 'i')] } }
      ];
    }

    // Récupérer les fichiers avec pagination et informations utilisateur
    const files = await File.find(filter)
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Compter le nombre total de fichiers pour la pagination
    const total = await File.countDocuments(filter);

    // Formater la taille des fichiers
    const formattedFiles = files.map(file => ({
      _id: file._id,
      filename: file.filename,
      originalName: file.originalName,
      path: file.path,
      size: file.getFormattedSize(),
      isStl: file.isStl,
      stlInfo: file.stlInfo,
      isArchived: file.isArchived,
      tags: file.tags,
      description: file.description,
      user: file.user,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt
    }));

    res.status(200).json({
      success: true,
      count: files.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      files: formattedFiles
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer un fichier par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du fichier
 */
const getFileById = async (req, res, next) => {
  try {
    const fileId = req.params.id;
    const file = await File.findById(fileId);

    if (!file) {
      return next(new ApiError('Fichier non trouvé', 404));
    }

    // Vérifier si l'utilisateur est autorisé à accéder au fichier
    if (file.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError('Accès non autorisé', 403));
    }

    res.status(200).json({
      success: true,
      file: {
        _id: file._id,
        filename: file.filename,
        originalName: file.originalName,
        path: file.path,
        size: file.getFormattedSize(),
        isStl: file.isStl,
        stlInfo: file.stlInfo,
        isArchived: file.isArchived,
        tags: file.tags,
        description: file.description,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour les informations d'un fichier
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du fichier mis à jour
 */
const updateFile = async (req, res, next) => {
  try {
    const fileId = req.params.id;
    const { description, tags, isArchived } = req.body;

    const file = await File.findById(fileId);
    if (!file) {
      return next(new ApiError('Fichier non trouvé', 404));
    }

    // Vérifier si l'utilisateur est autorisé à modifier le fichier
    if (file.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError('Accès non autorisé', 403));
    }

    // Mettre à jour les champs
    if (description !== undefined) file.description = description;
    if (tags !== undefined) file.tags = tags.split(',').map(tag => tag.trim());
    if (isArchived !== undefined) file.isArchived = isArchived === 'true';

    await file.save();

    res.status(200).json({
      success: true,
      message: 'Fichier mis à jour avec succès',
      file: {
        _id: file._id,
        filename: file.filename,
        originalName: file.originalName,
        path: file.path,
        size: file.getFormattedSize(),
        isStl: file.isStl,
        stlInfo: file.stlInfo,
        isArchived: file.isArchived,
        tags: file.tags,
        description: file.description,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprimer un fichier
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant la suppression
 */
const deleteFile = async (req, res, next) => {
  try {
    const fileId = req.params.id;
    const file = await File.findById(fileId);

    if (!file) {
      return next(new ApiError('Fichier non trouvé', 404));
    }

    // Vérifier si l'utilisateur est autorisé à supprimer le fichier
    if (file.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError('Accès non autorisé', 403));
    }

    // Supprimer le fichier physique
    const filePath = path.join(__dirname, '../../', file.path);
    fs.unlink(filePath, (err) => {
      if (err) console.error('Erreur lors de la suppression du fichier:', err);
    });

    // Supprimer l'entrée de la base de données
    await File.findByIdAndDelete(fileId);

    res.status(200).json({
      success: true,
      message: 'Fichier supprimé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadStlFile,
  getUserFiles,
  getAllFiles,
  getFileById,
  updateFile,
  deleteFile
};
