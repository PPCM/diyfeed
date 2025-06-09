/**
 * Utilitaire d'analyse de fichiers STL
 * Extrait les informations des fichiers STL (volume, dimensions, etc.)
 */

const fs = require('fs');
const path = require('path');

/**
 * Analyse un fichier STL pour extraire ses informations
 * @param {string} filePath - Chemin du fichier STL
 * @returns {Promise<Object>} - Informations du fichier STL
 */
const analyzeStlFile = (filePath) => {
  return new Promise((resolve, reject) => {
    fs.readFile(filePath, (err, data) => {
      if (err) {
        return reject(err);
      }

      try {
        // Vérifier si le fichier est au format ASCII ou binaire
        const isAscii = isAsciiStl(data);
        
        if (isAscii) {
          // Analyser le fichier STL ASCII
          const stlInfo = parseAsciiStl(data);
          resolve(stlInfo);
        } else {
          // Analyser le fichier STL binaire
          const stlInfo = parseBinaryStl(data);
          resolve(stlInfo);
        }
      } catch (error) {
        console.error('Erreur lors de l\'analyse du fichier STL:', error);
        // Renvoyer des informations par défaut en cas d'erreur
        resolve({
          volume: 0,
          surfaceArea: 0,
          dimensions: {
            x: 0,
            y: 0,
            z: 0
          },
          triangles: 0
        });
      }
    });
  });
};

/**
 * Vérifie si un fichier STL est au format ASCII
 * @param {Buffer} data - Contenu du fichier
 * @returns {boolean} - True si le fichier est au format ASCII
 */
const isAsciiStl = (data) => {
  // Un fichier STL ASCII commence généralement par "solid"
  const header = data.slice(0, 5).toString().toLowerCase();
  return header.includes('solid');
};

/**
 * Analyse un fichier STL ASCII
 * @param {Buffer} data - Contenu du fichier
 * @returns {Object} - Informations du fichier STL
 */
const parseAsciiStl = (data) => {
  const content = data.toString();
  const lines = content.split('\n');
  
  // Compter le nombre de triangles (facets)
  const triangles = content.match(/facet normal/g)?.length || 0;
  
  // Initialiser les variables pour les dimensions
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  
  // Parcourir les lignes pour trouver les vertices
  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('vertex')) {
      const parts = trimmedLine.split(/\s+/);
      if (parts.length >= 4) {
        const x = parseFloat(parts[1]);
        const y = parseFloat(parts[2]);
        const z = parseFloat(parts[3]);
        
        // Mettre à jour les dimensions
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        minZ = Math.min(minZ, z);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
        maxZ = Math.max(maxZ, z);
      }
    }
  }
  
  // Calculer les dimensions
  const width = maxX - minX;
  const depth = maxY - minY;
  const height = maxZ - minZ;
  
  // Estimer le volume (approximation grossière)
  // Dans un cas réel, il faudrait utiliser une bibliothèque spécialisée
  const volume = width * depth * height * 0.5;
  
  // Estimer la surface (approximation grossière)
  // Dans un cas réel, il faudrait utiliser une bibliothèque spécialisée
  const surfaceArea = triangles * 0.5;
  
  return {
    volume: parseFloat(volume.toFixed(2)),
    surfaceArea: parseFloat(surfaceArea.toFixed(2)),
    dimensions: {
      x: parseFloat(width.toFixed(2)),
      y: parseFloat(depth.toFixed(2)),
      z: parseFloat(height.toFixed(2))
    },
    triangles
  };
};

/**
 * Analyse un fichier STL binaire
 * @param {Buffer} data - Contenu du fichier
 * @returns {Object} - Informations du fichier STL
 */
const parseBinaryStl = (data) => {
  // Lire le nombre de triangles (offset 80, 4 bytes, little-endian)
  const triangles = data.readUInt32LE(80);
  
  // Initialiser les variables pour les dimensions
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  
  // Parcourir les triangles
  for (let i = 0; i < triangles; i++) {
    // Chaque triangle commence à l'offset 84 + i * 50
    // (12 bytes pour la normale, 36 bytes pour les 3 vertices, 2 bytes pour l'attribut)
    const offset = 84 + i * 50;
    
    // Lire les 3 vertices
    for (let j = 0; j < 3; j++) {
      const vertexOffset = offset + 12 + j * 12; // 12 bytes après la normale + j * 12 bytes
      
      const x = data.readFloatLE(vertexOffset);
      const y = data.readFloatLE(vertexOffset + 4);
      const z = data.readFloatLE(vertexOffset + 8);
      
      // Mettre à jour les dimensions
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      minZ = Math.min(minZ, z);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      maxZ = Math.max(maxZ, z);
    }
  }
  
  // Calculer les dimensions
  const width = maxX - minX;
  const depth = maxY - minY;
  const height = maxZ - minZ;
  
  // Estimer le volume (approximation grossière)
  // Dans un cas réel, il faudrait utiliser une bibliothèque spécialisée
  const volume = width * depth * height * 0.5;
  
  // Estimer la surface (approximation grossière)
  // Dans un cas réel, il faudrait utiliser une bibliothèque spécialisée
  const surfaceArea = triangles * 0.5;
  
  return {
    volume: parseFloat(volume.toFixed(2)),
    surfaceArea: parseFloat(surfaceArea.toFixed(2)),
    dimensions: {
      x: parseFloat(width.toFixed(2)),
      y: parseFloat(depth.toFixed(2)),
      z: parseFloat(height.toFixed(2))
    },
    triangles
  };
};

module.exports = {
  analyzeStlFile
};
