/**
 * Utilitaire de débogage pour tester l'affichage du logo par défaut
 */

import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';

// Logo par défaut à tester - même chaîne que celle utilisée dans les composants
const DEFAULT_STORE_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAACXBIWXMAAAsTAAALEwEAmpwYAAAGAGlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDUgNzkuMTYzNDk5LCAyMDE4LzA4LzEzLTE2OjQwOjIyICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiAvPiA8L3JkZjpSREY+IDwveDp4bXBtZXRhPiA8P3hwYWNrZXQgZW5kPSJyIj8+YgAK2QAAABxpRE9UAAAAAgAAAAAAAAAgAAAAKAAAACAAAAAgAAABaSj0FVMAAACUSURBVHgB7NJBDQAhEMCwI3Jwgoz9t8GER9LYF1q2zN57zzA5W7KBsw0YYIABBhhggAEGGGCAAQYYYIABBhhggAEGGGCAAQYYYIABBhhggAEGGPg18Dp+YvvVAQMMMMAAAwwwwAADDDDAAAMMMMAAAwwwwAADDDDAAAMMMMAAAwwwwAADDHw2cJZ8zt6yq3r2wQADDLwe8AH8ZZnFuVXOEgAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyNS0wNi0wM1QyMjo0NDo1MSswMDowMCcNoKAAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjUtMDYtMDNUMjI6NDQ6NTErMDA6MDBWUBgcAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAEF6VFh0UmF3IHByb2ZpbGUgdHlwZSBpcHRjAAB4nOPyDAhxVigoyk/LzEnlUgADIwsuYwsTIxNLkxQDEyBEgDTDZAMYGwAAMF4qMXtFdD8AAAAASUVORK5CYII=';

/**
 * Composant de test du logo
 */
const LogoDebugger = () => {
  useEffect(() => {
    console.log('Test du logo par défaut:');
    console.log('1. La valeur de DEFAULT_STORE_LOGO est-elle définie?', !!DEFAULT_STORE_LOGO);
    console.log('2. Longueur de la chaîne base64:', DEFAULT_STORE_LOGO.length);
    
    // Créer une image pour tester le chargement
    const testImage = new Image();
    testImage.onload = () => console.log('3. L\'image se charge correctement!');
    testImage.onerror = (err) => console.error('3. Erreur de chargement de l\'image:', err);
    testImage.src = DEFAULT_STORE_LOGO;
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0, 
      bottom: 0,
      backgroundColor: 'white',
      zIndex: 10000,
      padding: 20,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      <h1>Test d'affichage du logo par défaut</h1>
      
      <div style={{ marginBottom: 20 }}>
        <h2>Image directement via la balise img:</h2>
        <img 
          src={DEFAULT_STORE_LOGO} 
          alt="Logo test direct" 
          style={{ width: 100, height: 100, border: '2px solid black' }}
        />
      </div>
      
      <div style={{ marginBottom: 20 }}>
        <h2>Image avec CSS spécifique:</h2>
        <img 
          src={DEFAULT_STORE_LOGO} 
          alt="Logo test avec CSS" 
          style={{ 
            width: 100, 
            height: 100, 
            objectFit: 'cover',
            borderRadius: '50%',  
            border: '4px solid blue'
          }}
        />
      </div>

      <div style={{ marginBottom: 20 }}>
        <h2>Image en background CSS:</h2>
        <div style={{ 
          width: 100, 
          height: 100, 
          borderRadius: '50%',
          border: '4px solid green',
          backgroundImage: `url(${DEFAULT_STORE_LOGO})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}></div>
      </div>
      
      <button onClick={() => {
        const testContainer = document.getElementById('logo-debug-container');
        if (testContainer) {
          testContainer.parentNode.removeChild(testContainer);
        }
      }} style={{ padding: '10px 20px', marginTop: 20 }}>
        Fermer ce test
      </button>
    </div>
  );
};

/**
 * Fonction pour injecter et tester le logo dans la page
 */
export const testDefaultLogo = () => {
  // Créer un conteneur pour notre composant de test
  const testContainer = document.createElement('div');
  testContainer.id = 'logo-debug-container';
  document.body.appendChild(testContainer);
  
  // Rendre notre composant de test dans ce conteneur
  ReactDOM.render(<LogoDebugger />, testContainer);
};

export default testDefaultLogo;
