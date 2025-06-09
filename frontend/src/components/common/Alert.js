/**
 * Composant d'alerte réutilisable
 * Utilisé pour afficher des messages de succès, d'erreur ou d'information
 */

import React from 'react';

/**
 * Composant d'alerte
 * @param {Object} props - Propriétés du composant
 * @param {string} props.type - Type d'alerte ('success', 'error', 'info', 'warning')
 * @param {string} props.message - Message à afficher
 * @param {Function} props.onClose - Fonction à exécuter lors de la fermeture
 * @returns {JSX.Element} - Composant d'alerte
 */
const Alert = ({ type, message, onClose }) => {
  // Définir les styles en fonction du type d'alerte
  const styles = {
    success: {
      bg: 'bg-green-50',
      border: 'border-green-500',
      text: 'text-green-700',
      icon: 'text-green-500',
      hover: 'hover:text-green-700',
      symbol: '✓'
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-500',
      text: 'text-red-700',
      icon: 'text-red-500',
      hover: 'hover:text-red-700',
      symbol: '⚠️'
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-500',
      text: 'text-blue-700',
      icon: 'text-blue-500',
      hover: 'hover:text-blue-700',
      symbol: 'ℹ️'
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-500',
      text: 'text-yellow-700',
      icon: 'text-yellow-500',
      hover: 'hover:text-yellow-700',
      symbol: '⚠️'
    }
  };

  // Utiliser les styles du type d'alerte ou par défaut ceux de l'erreur
  const currentStyle = styles[type] || styles.error;

  return (
    <div className={`${currentStyle.bg} border-l-4 ${currentStyle.border} p-4 mb-4 relative`}>
      <button
        className={`absolute top-2 right-2 ${currentStyle.icon} ${currentStyle.hover}`}
        onClick={onClose}
        aria-label="Fermer"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      <div className="flex items-center">
        <span className={`${currentStyle.icon} mr-2`}>{currentStyle.symbol}</span>
        <p className={`text-sm ${currentStyle.text} pr-6 my-0`}>{message}</p>
      </div>
    </div>
  );
};

export default Alert;
