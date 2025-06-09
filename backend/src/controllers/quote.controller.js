/**
 * Contrôleur de gestion des devis
 * Gère la création, la récupération et la mise à jour des devis
 */

const Quote = require('../models/quote.model');
const Product = require('../models/product.model');
const File = require('../models/file.model');
const { ApiError } = require('../middlewares/error.middleware');
const { sendEmail } = require('../utils/email.util');

/**
 * Créer un nouveau devis
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du devis créé
 */
const createQuote = async (req, res, next) => {
  try {
    const { files, products, customerNotes } = req.body;
    
    // Vérifier si les fichiers existent et appartiennent à l'utilisateur
    const fileIds = files.map(file => file.fileId);
    const userFiles = await File.find({ 
      _id: { $in: fileIds }, 
      user: req.user._id 
    });
    
    if (userFiles.length !== fileIds.length) {
      return next(new ApiError('Un ou plusieurs fichiers sont invalides ou n\'appartiennent pas à l\'utilisateur', 400));
    }
    
    // Vérifier si les produits existent
    const productIds = products.map(product => product.productId);
    const existingProducts = await Product.find({ 
      _id: { $in: productIds },
      isActive: true
    });
    
    if (existingProducts.length !== productIds.length) {
      return next(new ApiError('Un ou plusieurs produits sont invalides ou inactifs', 400));
    }
    
    // Calculer les prix et les délais de livraison
    const quoteProducts = [];
    let minDeliveryDays = Infinity;
    let maxDeliveryDays = 0;
    
    for (const productItem of products) {
      const product = existingProducts.find(p => p._id.toString() === productItem.productId);
      
      // Calculer le prix unitaire
      const unitPrice = product.calculatePrice({
        materialName: productItem.material,
        finishingName: productItem.finishing,
        quantity: 1
      });
      
      // Calculer le prix total
      const totalPrice = unitPrice * productItem.quantity;
      
      // Estimer le délai de livraison
      const leadTime = product.estimateLeadTime({
        quantity: productItem.quantity
      });
      
      // Mettre à jour les délais de livraison globaux
      minDeliveryDays = Math.min(minDeliveryDays, leadTime.min);
      maxDeliveryDays = Math.max(maxDeliveryDays, leadTime.max);
      
      quoteProducts.push({
        product: product._id,
        material: productItem.material,
        finishing: productItem.finishing,
        quantity: productItem.quantity,
        unitPrice,
        totalPrice
      });
    }
    
    // Créer le devis
    const quote = new Quote({
      user: req.user._id,
      files: files.map(file => ({
        file: file.fileId,
        quantity: file.quantity
      })),
      products: quoteProducts,
      subtotal: 0, // Sera calculé automatiquement
      taxRate: 20, // 20% par défaut
      taxAmount: 0, // Sera calculé automatiquement
      shippingCost: 0, // À définir par l'admin
      totalAmount: 0, // Sera calculé automatiquement
      customerNotes,
      status: 'draft',
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
      estimatedDelivery: {
        min: minDeliveryDays === Infinity ? 1 : minDeliveryDays,
        max: maxDeliveryDays === 0 ? 3 : maxDeliveryDays
      }
    });
    
    // Calculer le montant total
    quote.calculateTotal();
    
    await quote.save();
    
    // Envoyer un email de confirmation
    await sendEmail({
      to: req.user.email,
      subject: 'Votre demande de devis DIYFeed',
      template: 'quote-created',
      context: {
        name: req.user.firstName,
        quoteNumber: quote.quoteNumber,
        totalAmount: quote.totalAmount.toFixed(2),
        validUntil: quote.validUntil.toLocaleDateString()
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Devis créé avec succès',
      quote
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer tous les devis d'un utilisateur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec la liste des devis
 */
const getUserQuotes = async (req, res, next) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Filtres
    const filter = { user: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    
    // Récupérer les devis avec pagination
    const quotes = await Quote.find(filter)
      .populate('files.file', 'originalName')
      .populate('products.product', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    // Compter le nombre total de devis pour la pagination
    const total = await Quote.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: quotes.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      quotes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer tous les devis (admin uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec la liste des devis
 */
const getAllQuotes = async (req, res, next) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Filtres
    const filter = {};
    if (req.query.userId) filter.user = req.query.userId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      filter.$or = [
        { quoteNumber: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    // Récupérer les devis avec pagination
    const quotes = await Quote.find(filter)
      .populate('user', 'firstName lastName email')
      .populate('files.file', 'originalName')
      .populate('products.product', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    // Compter le nombre total de devis pour la pagination
    const total = await Quote.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: quotes.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      quotes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer un devis par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du devis
 */
const getQuoteById = async (req, res, next) => {
  try {
    const quoteId = req.params.id;
    const quote = await Quote.findById(quoteId)
      .populate('user', 'firstName lastName email company phone')
      .populate('files.file', 'originalName path size stlInfo')
      .populate('products.product', 'name description imageUrl');
    
    if (!quote) {
      return next(new ApiError('Devis non trouvé', 404));
    }
    
    // Vérifier si l'utilisateur est autorisé à accéder au devis
    if (quote.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError('Accès non autorisé', 403));
    }
    
    res.status(200).json({
      success: true,
      quote
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour un devis (admin uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON avec les détails du devis mis à jour
 */
const updateQuote = async (req, res, next) => {
  try {
    const quoteId = req.params.id;
    const { status, adminNotes, shippingCost, validUntil } = req.body;
    
    const quote = await Quote.findById(quoteId);
    if (!quote) {
      return next(new ApiError('Devis non trouvé', 404));
    }
    
    // Mettre à jour les champs
    if (status) quote.status = status;
    if (adminNotes) quote.adminNotes = adminNotes;
    if (shippingCost !== undefined) {
      quote.shippingCost = parseFloat(shippingCost);
      quote.calculateTotal();
    }
    if (validUntil) quote.validUntil = new Date(validUntil);
    
    await quote.save();
    
    // Si le statut a été mis à jour, envoyer un email de notification
    if (status && quote.status !== status) {
      const user = await User.findById(quote.user);
      
      await sendEmail({
        to: user.email,
        subject: `Mise à jour de votre devis DIYFeed ${quote.quoteNumber}`,
        template: 'quote-status-updated',
        context: {
          name: user.firstName,
          quoteNumber: quote.quoteNumber,
          status: quote.status,
          totalAmount: quote.totalAmount.toFixed(2),
          validUntil: quote.validUntil.toLocaleDateString()
        }
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Devis mis à jour avec succès',
      quote
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Accepter un devis (client uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant l'acceptation
 */
const acceptQuote = async (req, res, next) => {
  try {
    const quoteId = req.params.id;
    const quote = await Quote.findById(quoteId);
    
    if (!quote) {
      return next(new ApiError('Devis non trouvé', 404));
    }
    
    // Vérifier si l'utilisateur est autorisé à accepter le devis
    if (quote.user.toString() !== req.user._id.toString()) {
      return next(new ApiError('Accès non autorisé', 403));
    }
    
    // Vérifier si le devis est en attente
    if (quote.status !== 'pending') {
      return next(new ApiError('Ce devis ne peut pas être accepté car il n\'est pas en attente', 400));
    }
    
    // Vérifier si le devis est encore valide
    if (!quote.isValid()) {
      return next(new ApiError('Ce devis a expiré', 400));
    }
    
    // Mettre à jour le statut
    quote.status = 'approved';
    await quote.save();
    
    // Envoyer un email de confirmation à l'administrateur
    await sendEmail({
      to: process.env.ADMIN_EMAIL || 'admin@diyfeed.com',
      subject: `Devis ${quote.quoteNumber} accepté`,
      template: 'quote-accepted-admin',
      context: {
        quoteNumber: quote.quoteNumber,
        customerName: `${req.user.firstName} ${req.user.lastName}`,
        customerEmail: req.user.email,
        totalAmount: quote.totalAmount.toFixed(2)
      }
    });
    
    // Envoyer un email de confirmation au client
    await sendEmail({
      to: req.user.email,
      subject: 'Confirmation de votre commande DIYFeed',
      template: 'quote-accepted-customer',
      context: {
        name: req.user.firstName,
        quoteNumber: quote.quoteNumber,
        totalAmount: quote.totalAmount.toFixed(2),
        estimatedDelivery: `${quote.estimatedDelivery.min} à ${quote.estimatedDelivery.max} jours`
      }
    });
    
    res.status(200).json({
      success: true,
      message: 'Devis accepté avec succès',
      quote
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Rejeter un devis (client uniquement)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction middleware suivante
 * @returns {Promise<Object>} - Réponse JSON confirmant le rejet
 */
const rejectQuote = async (req, res, next) => {
  try {
    const quoteId = req.params.id;
    const { reason } = req.body;
    
    const quote = await Quote.findById(quoteId);
    if (!quote) {
      return next(new ApiError('Devis non trouvé', 404));
    }
    
    // Vérifier si l'utilisateur est autorisé à rejeter le devis
    if (quote.user.toString() !== req.user._id.toString()) {
      return next(new ApiError('Accès non autorisé', 403));
    }
    
    // Vérifier si le devis est en attente
    if (quote.status !== 'pending') {
      return next(new ApiError('Ce devis ne peut pas être rejeté car il n\'est pas en attente', 400));
    }
    
    // Mettre à jour le statut et ajouter la raison aux notes client
    quote.status = 'rejected';
    quote.customerNotes = quote.customerNotes 
      ? `${quote.customerNotes}\n\nRaison du rejet: ${reason}`
      : `Raison du rejet: ${reason}`;
    
    await quote.save();
    
    // Envoyer un email de notification à l'administrateur
    await sendEmail({
      to: process.env.ADMIN_EMAIL || 'admin@diyfeed.com',
      subject: `Devis ${quote.quoteNumber} rejeté`,
      template: 'quote-rejected-admin',
      context: {
        quoteNumber: quote.quoteNumber,
        customerName: `${req.user.firstName} ${req.user.lastName}`,
        customerEmail: req.user.email,
        reason: reason || 'Non spécifiée'
      }
    });
    
    res.status(200).json({
      success: true,
      message: 'Devis rejeté avec succès',
      quote
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createQuote,
  getUserQuotes,
  getAllQuotes,
  getQuoteById,
  updateQuote,
  acceptQuote,
  rejectQuote
};
