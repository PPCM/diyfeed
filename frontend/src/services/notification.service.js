/**
 * Service de notification centralisé pour DIYFeed
 * Utilise react-toastify pour afficher des notifications cohérentes dans toute l'application
 */

import { toast } from 'react-toastify';

// Garde une trace des notifications récentes pour éviter les doublons
const recentNotifications = new Map();

// Durée en millisecondes pendant laquelle une notification est considérée comme "récente"
const DEDUPLICATION_WINDOW = 3000;

/**
 * Vérifie si une notification avec le même message a été affichée récemment
 * @param {string} message - Le message de la notification
 * @param {string} type - Le type de notification (success, error, etc.)
 * @returns {boolean} - True si c'est un doublon, false sinon
 */
const isDuplicate = (message, type) => {
  const key = `${type}:${message}`;
  const timestamp = recentNotifications.get(key);
  
  if (timestamp && Date.now() - timestamp < DEDUPLICATION_WINDOW) {
    return true;
  }
  
  // Enregistrer cette notification comme récente
  recentNotifications.set(key, Date.now());
  
  // Nettoyer les anciennes entrées périodiquement
  setTimeout(() => {
    recentNotifications.delete(key);
  }, DEDUPLICATION_WINDOW);
  
  return false;
};

/**
 * Options par défaut pour les notifications
 */
const defaultOptions = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true
};

/**
 * Service de notification
 */
const notificationService = {
  /**
   * Affiche une notification de succès
   * @param {string} message - Message à afficher
   * @param {Object} options - Options supplémentaires pour react-toastify
   */
  success: (message, options = {}) => {
    if (isDuplicate(message, 'success')) return;
    toast.success(message, { ...defaultOptions, ...options });
  },
  
  /**
   * Affiche une notification d'erreur
   * @param {string} message - Message à afficher
   * @param {Object} options - Options supplémentaires pour react-toastify
   */
  error: (message, options = {}) => {
    if (isDuplicate(message, 'error')) return;
    toast.error(message, { ...defaultOptions, ...options });
  },
  
  /**
   * Affiche une notification d'information
   * @param {string} message - Message à afficher
   * @param {Object} options - Options supplémentaires pour react-toastify
   */
  info: (message, options = {}) => {
    if (isDuplicate(message, 'info')) return;
    toast.info(message, { ...defaultOptions, ...options });
  },
  
  /**
   * Affiche une notification d'avertissement
   * @param {string} message - Message à afficher
   * @param {Object} options - Options supplémentaires pour react-toastify
   */
  warning: (message, options = {}) => {
    if (isDuplicate(message, 'warning')) return;
    toast.warning(message, { ...defaultOptions, ...options });
  },
  
  /**
   * Efface toutes les notifications actuellement affichées
   */
  clearAll: () => {
    toast.dismiss();
  }
};

export default notificationService;
