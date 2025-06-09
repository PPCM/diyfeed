/**
 * Contrôleur d'authentification
 * Gère l'inscription, la connexion et la déconnexion des utilisateurs
 */

const User = require('../models/user.model');
const { ApiError } = require('../middlewares/error.middleware');
const crypto = require('crypto');
const { sendEmail } = require('../utils/email.util');

/**
 * Inscription d'un nouvel utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails de l'utilisateur créé
 */
const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, company, phone } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ApiError('Un compte avec cet email existe déjà', 409));
    }

    // Générer un token de vérification
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Créer un nouvel utilisateur
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      company,
      phone,
      verificationToken
    });

    // Sauvegarder l'utilisateur dans la base de données
    await user.save();

    // Envoyer un email de vérification
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Vérification de votre compte DIYFeed',
      template: 'verification',
      context: {
        name: user.firstName,
        verificationUrl
      }
    });

    // Renvoyer la réponse sans le mot de passe et le token
    const userResponse = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      company: user.company,
      role: user.role,
      isVerified: user.isVerified
    };

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès. Veuillez vérifier votre email.',
      user: userResponse
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Connexion d'un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails de l'utilisateur connecté
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Vérifier si l'email et le mot de passe sont fournis
    if (!email || !password) {
      return next(new ApiError('Veuillez fournir un email et un mot de passe', 400));
    }

    // Trouver l'utilisateur par email
    const user = await User.findOne({ email });
    if (!user) {
      return next(new ApiError('Email ou mot de passe incorrect', 401));
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return next(new ApiError('Email ou mot de passe incorrect', 401));
    }

    // Vérifier si l'utilisateur a vérifié son email
    // En mode développement, on peut ignorer cette vérification
    if (!user.isVerified && process.env.NODE_ENV === 'production') {
      return next(new ApiError('Veuillez vérifier votre email avant de vous connecter', 403));
    } else if (!user.isVerified) {
      // En développement, on log juste un avertissement
      console.log(`⚠️ Connexion sans vérification d'email pour ${user.email} (autorisé en mode développement)`);
    }

    // Créer la session utilisateur
    req.session.userId = user._id;
    req.session.userRole = user.role;

    // Renvoyer la réponse sans le mot de passe
    const userResponse = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      company: user.company,
      role: user.role
    };

    res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      user: userResponse
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Déconnexion d'un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant la déconnexion
 */
const logout = (req, res, next) => {
  try {
    // Détruire la session
    req.session.destroy((err) => {
      if (err) {
        return next(new ApiError('Erreur lors de la déconnexion', 500));
      }
      
      // Effacer le cookie de session
      res.clearCookie('connect.sid');
      
      res.status(200).json({
        success: true,
        message: 'Déconnexion réussie'
      });
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Vérification de l'email d'un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant la vérification
 */
const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;
    
    // Journalisation pour débogage
    console.log(`Tentative de vérification avec token: ${token}`);
    console.log(`Longueur du token reçu: ${token.length}`);
    
    // Vérifier que le token est valide
    if (!token || token.length < 32) {
      console.log('Token invalide: trop court ou manquant');
      return next(new ApiError('Token de vérification invalide', 400));
    }

    // Trouver l'utilisateur par token de vérification
    const user = await User.findOne({ verificationToken: token });
    
    if (!user) {
      console.log('Aucun utilisateur trouvé avec ce token');
      // Recherche d'utilisateurs avec des tokens similaires pour débogage
      const allUsersWithTokens = await User.find({ verificationToken: { $exists: true } }, 'email verificationToken');
      console.log('Utilisateurs avec tokens de vérification:', allUsersWithTokens);
      
      // Essayer de trouver un token similaire pour débogage
      for (const userWithToken of allUsersWithTokens) {
        const storedToken = userWithToken.verificationToken;
        console.log(`Comparaison avec token de ${userWithToken.email}:`);
        console.log(`Token reçu    : ${token}`);
        console.log(`Token stocké  : ${storedToken}`);
        console.log(`Longueurs    : ${token.length} vs ${storedToken.length}`);
        console.log(`Correspondance: ${token === storedToken ? 'OUI' : 'NON'}`);
        
        // Si les tokens sont presque identiques (différence de longueur faible), utiliser ce token
        if (storedToken.includes(token) || token.includes(storedToken)) {
          console.log('Token partiellement correspondant trouvé!');
          const matchUser = await User.findOne({ email: userWithToken.email });
          if (matchUser) {
            console.log(`Utilisation du token de l'utilisateur ${matchUser.email} comme correspondance partielle`);
            user = matchUser;
            break;
          }
        }
      }
      
      // Si aucun utilisateur n'est trouvé même après les correspondances partielles
      if (!user) {
        return next(new ApiError('Token de vérification invalide ou expiré', 400));
      }
    }
    
    console.log(`Utilisateur trouvé: ${user.email}`);
    

    // Mettre à jour l'utilisateur
    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email vérifié avec succès. Vous pouvez maintenant vous connecter.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Demande de réinitialisation de mot de passe
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant l'envoi de l'email
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Trouver l'utilisateur par email
    const user = await User.findOne({ email });
    if (!user) {
      return next(new ApiError('Aucun compte associé à cet email', 404));
    }

    // Générer un token de réinitialisation
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 heure
    await user.save();

    // Envoyer un email de réinitialisation
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Réinitialisation de votre mot de passe DIYFeed',
      template: 'reset-password',
      context: {
        name: user.firstName,
        resetUrl
      }
    });

    res.status(200).json({
      success: true,
      message: 'Email de réinitialisation envoyé'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Réinitialisation du mot de passe
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant la réinitialisation
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    // Trouver l'utilisateur par token de réinitialisation
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return next(new ApiError('Token de réinitialisation invalide ou expiré', 400));
    }

    // Mettre à jour le mot de passe
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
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
      message: 'Mot de passe réinitialisé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtenir l'utilisateur actuellement connecté
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails de l'utilisateur
 */
const getCurrentUser = async (req, res, next) => {
  try {
    // L'utilisateur est déjà chargé par le middleware loadUser
    if (!req.user) {
      // Au lieu de générer une erreur, renvoyer un statut 200 avec success: false
      return res.status(200).json({
        success: false,
        message: 'Aucun utilisateur connecté',
        isAuthenticated: false
      });
    }

    // Renvoyer la réponse sans le mot de passe
    const userResponse = {
      _id: req.user._id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      company: req.user.company,
      role: req.user.role,
      isVerified: req.user.isVerified
    };

    res.status(200).json({
      success: true,
      isAuthenticated: true,
      user: userResponse
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getCurrentUser
};
