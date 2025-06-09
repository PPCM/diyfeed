/**
 * Composant StoreLogo - Affiche le logo d'une boutique avec gestion des fallbacks
 * Utilise le logo par défaut si:
 * - Le logo est null/undefined
 * - L'URL du logo ne peut pas être chargée
 */

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { DEFAULT_STORE_LOGO } from '../../assets/default-store-logo';

/**
 * Composant pour afficher le logo d'une boutique avec gestion des erreurs
 * 
 * @param {Object} props - Propriétés du composant
 * @param {string|null} props.logo - URL ou chemin du logo de la boutique
 * @param {string} props.alt - Texte alternatif pour l'image
 * @param {string} props.className - Classes CSS supplémentaires
 * @param {Object} props.style - Styles CSS inline supplémentaires
 * @param {number} props.size - Taille du logo en pixels (carré)
 * @returns {JSX.Element} - Composant d'affichage de logo
 */
const StoreLogo = ({ 
  logo, 
  alt = "Logo de la boutique", 
  className = "", 
  style = {}, 
  size = 64,
  ...otherProps 
}) => {
  const [hasError, setHasError] = useState(false);
  
  // Fonction pour formater l'URL du logo
  const formatLogoUrl = (logoPath) => {
    if (!logoPath) return DEFAULT_STORE_LOGO;
    if (logoPath.startsWith('http')) return logoPath;
    if (logoPath.startsWith('/')) return logoPath;
    return `/${logoPath}`;
  };
  
  // Source de l'image: logo de la boutique ou logo par défaut
  const imgSrc = hasError || !logo ? DEFAULT_STORE_LOGO : formatLogoUrl(logo);
  
  // Styles combinés pour le conteneur
  const containerStyle = {
    width: size,
    height: size,
    borderRadius: '50%',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...style
  };
  
  // Styles pour l'image
  const imageStyle = {
    minWidth: '100%',
    minHeight: '100%',
    objectFit: 'cover',
    objectPosition: 'center',
  };
  
  return (
    <div style={containerStyle} className={className}>
      <img
        src={imgSrc}
        alt={alt}
        style={imageStyle}
        onError={() => setHasError(true)}
        {...otherProps}
      />
    </div>
  );
};

StoreLogo.propTypes = {
  logo: PropTypes.string,
  alt: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
  size: PropTypes.number
};

export default StoreLogo;
