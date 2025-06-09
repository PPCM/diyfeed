/**
 * Composant de téléchargement de fichiers STL
 * Permet aux utilisateurs de télécharger des fichiers pour l'impression 3D
 */

import React, { useState, useRef } from 'react';
import { fileService } from '../../services/api.service';

/**
 * Composant FileUploader
 * @param {Object} props - Propriétés du composant
 * @param {Function} props.onFileUploaded - Fonction appelée après le téléchargement réussi
 * @param {Function} props.onError - Fonction appelée en cas d'erreur
 * @returns {JSX.Element} - Composant FileUploader
 */
const FileUploader = ({ onFileUploaded, onError }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Taille maximale de fichier (10 Mo)
  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  /**
   * Gérer la sélection de fichier
   * @param {Event} e - Événement de changement
   */
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  /**
   * Valider et définir le fichier
   * @param {File} selectedFile - Fichier sélectionné
   */
  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) return;

    // Vérifier le type de fichier
    if (!selectedFile.name.toLowerCase().endsWith('.stl')) {
      onError && onError('Format de fichier non pris en charge. Veuillez télécharger un fichier STL.');
      return;
    }

    // Vérifier la taille du fichier
    if (selectedFile.size > MAX_FILE_SIZE) {
      onError && onError(`La taille du fichier dépasse la limite de ${MAX_FILE_SIZE / (1024 * 1024)} Mo.`);
      return;
    }

    setFile(selectedFile);
  };

  /**
   * Gérer le glisser-déposer
   * @param {Event} e - Événement de glisser-déposer
   * @param {string} type - Type d'événement
   */
  const handleDrag = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (type === 'dragenter' || type === 'dragover') {
      setDragActive(true);
    } else if (type === 'dragleave') {
      setDragActive(false);
    }
  };

  /**
   * Gérer le dépôt de fichier
   * @param {Event} e - Événement de dépôt
   */
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  /**
   * Ouvrir le sélecteur de fichier
   */
  const openFileSelector = () => {
    fileInputRef.current.click();
  };

  /**
   * Télécharger le fichier
   */
  const uploadFile = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setUploadProgress(0);

      // Créer un objet FormData pour l'upload
      const formData = new FormData();
      formData.append('file', file);

      // Configurer l'upload avec suivi de progression
      const config = {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      };

      // Appeler le service d'upload
      const response = await fileService.uploadFile(file);
      
      // Réinitialiser l'état
      setFile(null);
      setUploading(false);
      setUploadProgress(0);
      
      // Appeler le callback avec les données du fichier téléchargé
      onFileUploaded && onFileUploaded(response);
    } catch (error) {
      console.error('Erreur lors du téléchargement du fichier:', error);
      setUploading(false);
      onError && onError(
        error.response?.data?.message || 
        'Une erreur s\'est produite lors du téléchargement du fichier. Veuillez réessayer.'
      );
    }
  };

  /**
   * Annuler le téléchargement
   */
  const cancelUpload = () => {
    setFile(null);
    setUploading(false);
    setUploadProgress(0);
  };

  return (
    <div className="w-full">
      {/* Zone de glisser-déposer */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'}
          ${file ? 'bg-green-50 border-green-300' : ''}`}
        onClick={openFileSelector}
        onDragEnter={(e) => handleDrag(e, 'dragenter')}
        onDragOver={(e) => handleDrag(e, 'dragover')}
        onDragLeave={(e) => handleDrag(e, 'dragleave')}
        onDrop={handleDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".stl"
          className="hidden"
        />
        
        {!file ? (
          <div>
            <div className="flex justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
            </div>
            <p className="text-lg font-medium text-gray-700">
              Déposez votre fichier STL ici ou cliquez pour parcourir
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Taille maximale: 10 Mo
            </p>
          </div>
        ) : (
          <div>
            <div className="flex justify-center mb-4">
              <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <p className="text-lg font-medium text-gray-700">
              {file.name}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {(file.size / (1024 * 1024)).toFixed(2)} Mo
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      {file && !uploading && (
        <div className="flex justify-end mt-4 space-x-3">
          <button
            type="button"
            onClick={cancelUpload}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={uploadFile}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700"
          >
            Télécharger
          </button>
        </div>
      )}

      {/* Barre de progression */}
      {uploading && (
        <div className="mt-4">
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">Téléchargement en cours...</span>
            <span className="text-sm font-medium text-gray-700">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
