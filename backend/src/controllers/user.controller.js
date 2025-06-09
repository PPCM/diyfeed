/**
 * Contrôleur de gestion des utilisateurs
 * Gère les opérations CRUD sur les utilisateurs
 */

const User = require('../models/user.model');
const { ApiError } = require('../middlewares/error.middleware');
const { sendEmail } = require('../utils/email.util');
const crypto = require('crypto');

/**
 * Récupérer tous les utilisateurs (admin uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec la liste des utilisateurs
 */
const getAllUsers = async (req, res, next) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Filtres
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.isVerified) filter.isVerified = req.query.isVerified === 'true';
    if (req.query.search) {
      filter.$or = [
        { firstName: { $regex: req.query.search, $options: 'i' } },
        { lastName: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { company: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Récupérer les utilisateurs avec pagination
    const users = await User.find(filter)
      .select('-password -verificationToken -resetPasswordToken -resetPasswordExpires')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Compter le nombre total d'utilisateurs pour la pagination
    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer un utilisateur par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails de l'utilisateur
 */
const getUserById = async (req, res, next) => {
  try {
    const { id: userId } = req.params;

    // Vérifier si l'utilisateur est authentifié
    if (!req.user) {
      return next(new ApiError('Utilisateur non authentifié', 401));
    }
    
    // Cas spécial pour la route /admin/users/new
    if (userId === 'new') {
      // Si l'utilisateur n'est pas admin, refuser l'accès
      if (req.user.role !== 'admin') {
        return next(new ApiError('Accès non autorisé', 403));
      }
      
      // Renvoyer un objet utilisateur vide pour le formulaire de création
      return res.status(200).json({
        success: true,
        user: {
          _id: 'new',
          firstName: '',
          lastName: '',
          email: '',
          role: 'client',
          isVerified: false
        }
      });
    }

    // Vérifier si l'utilisateur est admin ou s'il consulte son propre profil
    if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
      return next(new ApiError('Accès non autorisé', 403));
    }

    const user = await User.findById(userId)
      .select('-password -verificationToken -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return next(new ApiError('Utilisateur non trouvé', 404));
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour un utilisateur ou en créer un nouveau si l'ID est "new"
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails de l'utilisateur mis à jour ou créé
 */
const updateUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    // Cas spécial: création d'un nouvel utilisateur (ID = "new")
    if (userId === 'new') {
      // Vérifier que l'utilisateur est admin
      if (req.user.role !== 'admin') {
        return next(new ApiError('Seuls les administrateurs peuvent créer de nouveaux utilisateurs', 403));
      }

      // Extraire les données pour le nouvel utilisateur
      const {
        firstName,
        lastName,
        email,
        company,
        phone,
        address,
        role,
        isVerified
      } = req.body;

      // Vérifier si l'email est fourni
      if (!email) {
        return next(new ApiError('L\'email est requis', 400));
      }

      // Vérifier si l'utilisateur existe déjà
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return next(new ApiError('Un compte avec cet email existe déjà', 409));
      }

      // Générer un mot de passe temporaire
      const tempPassword = crypto.randomBytes(8).toString('hex');

      // Générer un token de vérification
      const verificationToken = crypto.randomBytes(32).toString('hex');

      // Créer un nouvel utilisateur
      const newUser = new User({
        firstName,
        lastName,
        email,
        password: tempPassword,
        company,
        phone,
        address,
        role: role || 'client',
        verificationToken: isVerified ? undefined : verificationToken,
        isVerified: isVerified || false
      });

      // Sauvegarder l'utilisateur dans la base de données
      await newUser.save();

      // Envoyer un email de bienvenue et de définition de mot de passe
      if (isVerified) {
        // Si l'utilisateur est déjà vérifié, envoyer seulement les informations de connexion
        await sendEmail({
          to: newUser.email,
          subject: 'Votre compte DIYFeed a été créé',
          template: 'admin-created-account-verified',
          context: {
            name: newUser.firstName,
            tempPassword,
            frontendUrl: process.env.FRONTEND_URL
          }
        });
      } else {
        // Sinon, envoyer également le lien de vérification
        const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
        await sendEmail({
          to: newUser.email,
          subject: 'Votre compte DIYFeed a été créé',
          template: 'admin-created-account',
          context: {
            name: newUser.firstName,
            verificationUrl,
            tempPassword
          }
        });
      }

      // Renvoyer la réponse sans le mot de passe et le token
      const userResponse = newUser.toObject();
      delete userResponse.password;
      delete userResponse.verificationToken;
      delete userResponse.resetPasswordToken;
      delete userResponse.resetPasswordExpires;

      return res.status(201).json({
        success: true,
        message: 'Utilisateur créé avec succès. Un email a été envoyé avec les instructions.',
        user: userResponse
      });
    }

    // Cas normal: mise à jour d'un utilisateur existant
    // Vérifier si l'utilisateur est autorisé à modifier ce profil
    if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
      return next(new ApiError('Accès non autorisé', 403));
    }

    // Extraire les données à mettre à jour
    const {
      firstName,
      lastName,
      email,
      company,
      phone,
      address,
      isVerified
    } = req.body;

    // Construire l'objet de mise à jour
    const updateData = {
      firstName,
      lastName,
      email,
      company,
      phone,
      address
    };
    
    // Si l'utilisateur est admin, il peut également modifier le statut de vérification
    if (req.user.role === 'admin' && isVerified !== undefined) {
      updateData.isVerified = isVerified;
    }

    // Si l'utilisateur est admin, il peut également modifier le rôle
    if (req.user.role === 'admin' && req.body.role) {
      updateData.role = req.body.role;
    }

    // Mettre à jour l'utilisateur
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password -verificationToken -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return next(new ApiError('Utilisateur non trouvé', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Utilisateur mis à jour avec succès',
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Changer le mot de passe d'un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant le changement
 */
const changePassword = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Vérifier si l'utilisateur modifie son propre mot de passe
    if (req.user._id.toString() !== userId) {
      return next(new ApiError('Accès non autorisé', 403));
    }

    const { currentPassword, newPassword } = req.body;
    
    // Vérifier si les mots de passe sont fournis
    if (!currentPassword || !newPassword) {
      return next(new ApiError('Veuillez fournir le mot de passe actuel et le nouveau mot de passe', 400));
    }

    // Récupérer l'utilisateur avec le mot de passe
    const user = await User.findById(userId);
    
    // Vérifier le mot de passe actuel
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return next(new ApiError('Mot de passe actuel incorrect', 401));
    }

    // Mettre à jour le mot de passe
    user.password = newPassword;
    await user.save();

    // Envoyer un email de confirmation
    await sendEmail({
      to: user.email,
      subject: 'Votre mot de passe a été modifié',
      template: 'password-changed',
      context: {
        name: user.firstName
      }
    });

    res.status(200).json({
      success: true,
      message: 'Mot de passe modifié avec succès'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprimer un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant la suppression
 */
const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Seul un admin peut supprimer un utilisateur
    if (req.user.role !== 'admin') {
      return next(new ApiError('Accès non autorisé', 403));
    }

    const user = await User.findByIdAndDelete(userId);
    
    if (!user) {
      return next(new ApiError('Utilisateur non trouvé', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Utilisateur supprimé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Envoyer un nouvel email de vérification à un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant l'envoi de l'email
 */
const sendVerificationEmail = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Seul un admin peut envoyer un email de vérification pour un autre utilisateur
    if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
      return next(new ApiError('Accès non autorisé', 403));
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return next(new ApiError('Utilisateur non trouvé', 404));
    }

    // Si l'utilisateur est déjà vérifié
    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Cet utilisateur est déjà vérifié'
      });
    }

    // Générer un nouveau token de vérification
    const verificationToken = require('crypto').randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    await user.save();

    // Construire l'URL de vérification
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

    // Envoyer l'email de vérification
    await sendEmail({
      to: user.email,
      subject: 'Vérifiez votre adresse email',
      template: 'verification',
      context: {
        name: user.firstName,
        verificationUrl
      }
    });

    res.status(200).json({
      success: true,
      message: 'Email de vérification envoyé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Réinitialiser le mot de passe d'un utilisateur (admin uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant la réinitialisation
 */
const resetUserPassword = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Seul un admin peut réinitialiser le mot de passe d'un utilisateur
    if (req.user.role !== 'admin') {
      return next(new ApiError('Accès non autorisé', 403));
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return next(new ApiError('Utilisateur non trouvé', 404));
    }

    const { newPassword, sendEmail: shouldSendEmail } = req.body;
    
    // Vérifier si un nouveau mot de passe est fourni
    if (!newPassword) {
      return next(new ApiError('Veuillez fournir un nouveau mot de passe', 400));
    }

    // Mettre à jour le mot de passe
    user.password = newPassword;
    await user.save();

    // Envoyer un email de notification si demandé
    if (shouldSendEmail) {
      await sendEmail({
        to: user.email,
        subject: 'Votre mot de passe a été réinitialisé',
        template: 'password-reset-admin',
        context: {
          name: user.firstName,
          newPassword: newPassword
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  changePassword,
  deleteUser,
  sendVerificationEmail,
  resetUserPassword
};
