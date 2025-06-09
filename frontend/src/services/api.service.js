/**
 * Service API
 * Gère les appels HTTP vers l'API backend
 */

import axios from 'axios';

// Créer une instance axios avec la configuration de base
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Définir les défaults globaux d'axios pour s'assurer que les cookies sont envoyés
axios.defaults.withCredentials = true;

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Gérer les erreurs d'authentification (401)
    if (error.response && error.response.status === 401) {
      // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Service API pour les utilisateurs
 */
export const userService = {
  /**
   * Obtenir le profil de l'utilisateur actuel
   * @returns {Promise<Object>} - Données de l'utilisateur
   */
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  /**
   * Mettre à jour le profil de l'utilisateur
   * @param {string} userId - ID de l'utilisateur
   * @param {Object} userData - Données à mettre à jour
   * @returns {Promise<Object>} - Résultat de la mise à jour
   */
  updateProfile: async (userId, userData) => {
    const response = await api.put(`/users/${userId}`, userData);
    return response.data;
  },

  /**
   * Changer le mot de passe de l'utilisateur
   * @param {string} userId - ID de l'utilisateur
   * @param {string} currentPassword - Mot de passe actuel
   * @param {string} newPassword - Nouveau mot de passe
   * @returns {Promise<Object>} - Résultat du changement
   */
  changePassword: async (userId, currentPassword, newPassword) => {
    const response = await api.put(`/users/${userId}/change-password`, {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

/**
 * Service API pour les fichiers
 */
export const fileService = {
  /**
   * Uploader un fichier STL
   * @param {File} file - Fichier à uploader
   * @param {Object} metadata - Métadonnées du fichier
   * @returns {Promise<Object>} - Résultat de l'upload
   */
  uploadFile: async (file, metadata = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Ajouter les métadonnées
    Object.keys(metadata).forEach((key) => {
      formData.append(key, metadata[key]);
    });
    
    const response = await api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Obtenir les fichiers de l'utilisateur
   * @param {Object} params - Paramètres de requête
   * @returns {Promise<Object>} - Liste des fichiers
   */
  getUserFiles: async (params = {}) => {
    const response = await api.get('/files/me', { params });
    return response.data;
  },

  /**
   * Obtenir un fichier par son ID
   * @param {string} fileId - ID du fichier
   * @returns {Promise<Object>} - Détails du fichier
   */
  getFileById: async (fileId) => {
    const response = await api.get(`/files/${fileId}`);
    return response.data;
  },

  /**
   * Mettre à jour les informations d'un fichier
   * @param {string} fileId - ID du fichier
   * @param {Object} fileData - Données à mettre à jour
   * @returns {Promise<Object>} - Résultat de la mise à jour
   */
  updateFile: async (fileId, fileData) => {
    const response = await api.put(`/files/${fileId}`, fileData);
    return response.data;
  },

  /**
   * Supprimer un fichier
   * @param {string} fileId - ID du fichier
   * @returns {Promise<Object>} - Résultat de la suppression
   */
  deleteFile: async (fileId) => {
    const response = await api.delete(`/files/${fileId}`);
    return response.data;
  },
};

/**
 * Service API pour les produits
 */
export const productService = {
  /**
   * Obtenir tous les produits
   * @param {Object} params - Paramètres de requête
   * @returns {Promise<Object>} - Liste des produits
   */
  getAllProducts: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
  },

  /**
   * Obtenir un produit par son ID
   * @param {string} productId - ID du produit
   * @returns {Promise<Object>} - Détails du produit
   */
  getProductById: async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
  },

  /**
   * Calculer le prix d'un produit
   * @param {string} productId - ID du produit
   * @param {Object} params - Paramètres pour le calcul
   * @returns {Promise<Object>} - Prix calculé
   */
  calculatePrice: async (productId, params) => {
    const response = await api.post(`/products/${productId}/calculate-price`, params);
    return response.data;
  },
};

/**
 * Service API pour les devis
 */
export const quoteService = {
  /**
   * Créer un nouveau devis
   * @param {Object} quoteData - Données du devis
   * @returns {Promise<Object>} - Devis créé
   */
  createQuote: async (quoteData) => {
    const response = await api.post('/quotes', quoteData);
    return response.data;
  },

  /**
   * Obtenir les devis de l'utilisateur
   * @param {Object} params - Paramètres de requête
   * @returns {Promise<Object>} - Liste des devis
   */
  getUserQuotes: async (params = {}) => {
    const response = await api.get('/quotes/me', { params });
    return response.data;
  },

  /**
   * Obtenir un devis par son ID
   * @param {string} quoteId - ID du devis
   * @returns {Promise<Object>} - Détails du devis
   */
  getQuoteById: async (quoteId) => {
    const response = await api.get(`/quotes/${quoteId}`);
    return response.data;
  },

  /**
   * Accepter un devis
   * @param {string} quoteId - ID du devis
   * @returns {Promise<Object>} - Résultat de l'acceptation
   */
  acceptQuote: async (quoteId) => {
    const response = await api.post(`/quotes/${quoteId}/accept`);
    return response.data;
  },

  /**
   * Rejeter un devis
   * @param {string} quoteId - ID du devis
   * @param {string} reason - Raison du rejet
   * @returns {Promise<Object>} - Résultat du rejet
   */
  rejectQuote: async (quoteId, reason) => {
    const response = await api.post(`/quotes/${quoteId}/reject`, { reason });
    return response.data;
  },
};

/**
 * Service API pour l'administration
 */
export const adminService = {
  /**
   * Obtenir tous les utilisateurs (admin uniquement)
   * @param {Object} params - Paramètres de requête (page, limit, search, role, isVerified)
   * @returns {Promise<Object>} - Liste des utilisateurs
   */
  getAllUsers: async (params = {}) => {
    try {
      const response = await api.get('/users', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      return { success: false, message: error.response?.data?.message || 'Erreur lors de la récupération des utilisateurs' };
    }
  },

  /**
   * Obtenir un utilisateur par son ID
   * @param {string} userId - ID de l'utilisateur
   * @returns {Promise<Object>} - Détails de l'utilisateur
   */
  getUserById: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de l'utilisateur ${userId}:`, error);
      return { success: false, message: error.response?.data?.message || 'Erreur lors de la récupération de l\'utilisateur' };
    }
  },

  /**
   * Mettre à jour un utilisateur
   * @param {string} userId - ID de l'utilisateur
   * @param {Object} userData - Données à mettre à jour
   * @returns {Promise<Object>} - Résultat de la mise à jour
   */
  updateUser: async (userId, userData) => {
    try {
      const response = await api.put(`/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de l'utilisateur ${userId}:`, error);
      return { success: false, message: error.response?.data?.message || 'Erreur lors de la mise à jour de l\'utilisateur' };
    }
  },

  /**
   * Envoyer un email de vérification à un utilisateur
   * @param {string} userId - ID de l'utilisateur
   * @returns {Promise<Object>} - Résultat de l'envoi
   */
  sendVerificationEmail: async (userId) => {
    try {
      const response = await api.post(`/users/${userId}/send-verification`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de l'envoi de l'email de vérification à l'utilisateur ${userId}:`, error);
      return { success: false, message: error.response?.data?.message || 'Erreur lors de l\'envoi de l\'email de vérification' };
    }
  },

  /**
   * Réinitialiser le mot de passe d'un utilisateur
   * @param {string} userId - ID de l'utilisateur
   * @param {string} newPassword - Nouveau mot de passe
   * @param {boolean} sendEmail - Envoyer un email avec le nouveau mot de passe
   * @returns {Promise<Object>} - Résultat de la réinitialisation
   */
  resetUserPassword: async (userId, newPassword, sendEmail = true) => {
    try {
      const response = await api.post(`/users/${userId}/reset-password`, {
        newPassword,
        sendEmail
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la réinitialisation du mot de passe de l'utilisateur ${userId}:`, error);
      return { success: false, message: error.response?.data?.message || 'Erreur lors de la réinitialisation du mot de passe' };
    }
  },

  /**
   * Supprimer un utilisateur
   * @param {string} userId - ID de l'utilisateur
   * @returns {Promise<Object>} - Résultat de la suppression
   */
  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression de l'utilisateur ${userId}:`, error);
      return { success: false, message: error.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur' };
    }
  },
};

/**
 * Service API pour les boutiques
 */
export const storeService = {
  /**
   * Obtenir toutes les boutiques
   * @param {Object} filters - Filtres à appliquer
   * @param {number} page - Numéro de page
   * @param {number} limit - Nombre d'éléments par page
   * @returns {Promise<Object>} - Liste des boutiques
   */
  getAllStores: async (filters = {}, page = 1, limit = 10) => {
    try {
      let queryString = `?page=${page}&limit=${limit}`;
      
      // Ajouter les filtres à la requête
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          queryString += `&${key}=${encodeURIComponent(filters[key])}`;
        }
      });
      
      const response = await api.get(`/stores${queryString}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des boutiques:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de la récupération des boutiques' 
      };
    }
  },
  
  /**
   * Obtenir une boutique par son ID ou slug
   * @param {string} idOrSlug - ID ou slug de la boutique
   * @returns {Promise<Object>} - Détails de la boutique
   */
  getStore: async (idOrSlug) => {
    try {
      const response = await api.get(`/stores/${idOrSlug}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la boutique ${idOrSlug}:`, error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de la récupération de la boutique' 
      };
    }
  },
  
  /**
   * Obtenir les boutiques de l'utilisateur connecté
   * @returns {Promise<Object>} - Liste des boutiques de l'utilisateur
   */
  getMyStores: async () => {
    try {
      const response = await api.get('/stores/user/mystores');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de vos boutiques:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de la récupération de vos boutiques' 
      };
    }
  },
  
  /**
   * Créer une nouvelle boutique
   * @param {Object} storeData - Données de la boutique
   * @returns {Promise<Object>} - Boutique créée
   */
  createStore: async (storeData) => {
    try {
      // Utiliser FormData pour permettre l'upload de fichiers
      const formData = new FormData();
      
      // Ajouter les champs texte
      Object.keys(storeData).forEach(key => {
        if (key !== 'logo' && key !== 'coverImage') {
          if (typeof storeData[key] === 'object' && storeData[key] !== null) {
            formData.append(key, JSON.stringify(storeData[key]));
          } else {
            formData.append(key, storeData[key]);
          }
        }
      });
      
      // Ajouter les fichiers s'ils existent
      if (storeData.logo) {
        formData.append('logo', storeData.logo);
      }
      
      if (storeData.coverImage) {
        formData.append('coverImage', storeData.coverImage);
      }
      
      const response = await api.post('/stores', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la boutique:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de la création de la boutique' 
      };
    }
  },
  
  /**
   * Mettre à jour une boutique
   * @param {string} storeId - ID de la boutique
   * @param {Object} storeData - Données à mettre à jour
   * @returns {Promise<Object>} - Boutique mise à jour
   */
  updateStore: async (storeId, storeData) => {
    try {
      // Utiliser FormData pour permettre l'upload de fichiers
      const formData = new FormData();
      
      // Ajouter les champs texte
      Object.keys(storeData).forEach(key => {
        if (key !== 'logo' && key !== 'coverImage') {
          if (typeof storeData[key] === 'object' && storeData[key] !== null) {
            formData.append(key, JSON.stringify(storeData[key]));
          } else {
            formData.append(key, storeData[key]);
          }
        } 
        // Traitement spécial pour le logo avec valeur 'REMOVE'
        else if (key === 'logo' && storeData.logo === 'REMOVE') {
          formData.append('logo', 'REMOVE');
        }
        // Traitement spécial pour coverImage avec valeur 'REMOVE' 
        else if (key === 'coverImage' && storeData.coverImage === 'REMOVE') {
          formData.append('coverImage', 'REMOVE');
        }
      });
      
      // Ajouter les fichiers s'ils existent
      if (storeData.logo && storeData.logo instanceof File) {
        formData.append('logo', storeData.logo);
      }
      
      if (storeData.coverImage && storeData.coverImage instanceof File) {
        formData.append('coverImage', storeData.coverImage);
      }
      
      const response = await api.put(`/stores/${storeId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la boutique ${storeId}:`, error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de la mise à jour de la boutique' 
      };
    }
  },
  
  /**
   * Supprimer une boutique
   * @param {string} storeId - ID de la boutique
   * @returns {Promise<Object>} - Résultat de la suppression
   */
  deleteStore: async (storeId) => {
    try {
      const response = await api.delete(`/stores/${storeId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la boutique ${storeId}:`, error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de la suppression de la boutique' 
      };
    }
  },
  
  /**
   * Vérifier une boutique (admin uniquement)
   * @param {string} storeId - ID de la boutique
   * @param {boolean} isVerified - Statut de vérification
   * @returns {Promise<Object>} - Boutique mise à jour
   */
  verifyStore: async (storeId, isVerified) => {
    try {
      const response = await api.patch(`/stores/${storeId}/verify`, { isVerified });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la vérification de la boutique ${storeId}:`, error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de la vérification de la boutique' 
      };
    }
  }
};

export default {
  userService,
  fileService,
  productService,
  quoteService,
  adminService,
  storeService
};
