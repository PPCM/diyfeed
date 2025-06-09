/**
 * Contexte d'authentification
 * Gère l'état d'authentification et les opérations liées à l'authentification
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

// Création du contexte d'authentification
const AuthContext = createContext();

/**
 * Fournisseur du contexte d'authentification
 * @param {Object} props - Propriétés du composant
 * @returns {JSX.Element} - Composant fournisseur du contexte
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Vérifier si l'utilisateur est authentifié
   * @returns {Promise<void>}
   */
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/auth/me', { withCredentials: true });
      
      if (response.data.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (err) {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Connecter un utilisateur
   * @param {string} email - Email de l'utilisateur
   * @param {string} password - Mot de passe de l'utilisateur
   * @returns {Promise<Object>} - Résultat de la connexion
   */
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post('/api/auth/login', { email, password }, { withCredentials: true });
      
      if (response.data.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true, user: response.data.user };
      } else {
        setError(response.data.message || 'Erreur de connexion');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erreur de connexion';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Inscrire un nouvel utilisateur
   * @param {Object} userData - Données de l'utilisateur
   * @returns {Promise<Object>} - Résultat de l'inscription
   */
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post('/api/auth/register', userData);
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        setError(response.data.message || 'Erreur d\'inscription');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erreur d\'inscription';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Déconnecter l'utilisateur
   * @returns {Promise<Object>} - Résultat de la déconnexion
   */
  const logout = async () => {
    try {
      setLoading(true);
      
      await axios.post('/api/auth/logout', {}, { withCredentials: true });
      
      setUser(null);
      setIsAuthenticated(false);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Erreur de déconnexion' };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Demander la réinitialisation du mot de passe
   * @param {string} email - Email de l'utilisateur
   * @returns {Promise<Object>} - Résultat de la demande
   */
  const forgotPassword = async (email) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post('/api/auth/forgot-password', { email });
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        setError(response.data.message || 'Erreur lors de la demande');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erreur lors de la demande';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Réinitialiser le mot de passe
   * @param {string} token - Token de réinitialisation
   * @param {string} password - Nouveau mot de passe
   * @returns {Promise<Object>} - Résultat de la réinitialisation
   */
  const resetPassword = async (token, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post('/api/auth/reset-password', { token, password });
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        setError(response.data.message || 'Erreur lors de la réinitialisation');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erreur lors de la réinitialisation';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Vérifier l'email de l'utilisateur
   * @param {string} token - Token de vérification
   * @returns {Promise<Object>} - Résultat de la vérification
   */
  const verifyEmail = async (token) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`/api/auth/verify-email/${token}`);
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        setError(response.data.message || 'Erreur lors de la vérification');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erreur lors de la vérification';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mettre à jour le profil de l'utilisateur
   * @param {Object} userData - Nouvelles données de l'utilisateur
   * @returns {Promise<Object>} - Résultat de la mise à jour
   */
  const updateProfile = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.put(`/api/users/${user._id}`, userData, { withCredentials: true });
      
      if (response.data.success) {
        setUser(response.data.user);
        return { success: true, message: response.data.message };
      } else {
        setError(response.data.message || 'Erreur lors de la mise à jour');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erreur lors de la mise à jour';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Changer le mot de passe de l'utilisateur
   * @param {string} currentPassword - Mot de passe actuel
   * @param {string} newPassword - Nouveau mot de passe
   * @returns {Promise<Object>} - Résultat du changement
   */
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.put(
        `/api/users/${user._id}/change-password`,
        { currentPassword, newPassword },
        { withCredentials: true }
      );
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        setError(response.data.message || 'Erreur lors du changement de mot de passe');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erreur lors du changement de mot de passe';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Valeur du contexte
  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    checkAuth,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    updateProfile,
    changePassword
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook personnalisé pour utiliser le contexte d'authentification
 * @returns {Object} - Contexte d'authentification
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};
