/**
 * Page de gestion des fichiers utilisateur
 * Affiche et permet de gérer les fichiers STL téléchargés par l'utilisateur
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fileService } from '../../services/api.service';
import FileUploader from '../../components/file-upload/FileUploader';

/**
 * Composant de la page de fichiers
 * @returns {JSX.Element} - Composant page de fichiers
 */
const FilesPage = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showUploader, setShowUploader] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Charger les fichiers au chargement de la page
  useEffect(() => {
    fetchFiles();
  }, []);

  /**
   * Récupérer les fichiers de l'utilisateur
   */
  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fileService.getUserFiles();
      setFiles(response.files || []);
    } catch (err) {
      console.error('Erreur lors du chargement des fichiers:', err);
      setError('Impossible de charger vos fichiers. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Gérer le téléchargement de fichier réussi
   * @param {Object} uploadedFile - Fichier téléchargé
   */
  const handleFileUploaded = (uploadedFile) => {
    setFiles(prevFiles => [uploadedFile, ...prevFiles]);
    setShowUploader(false);
    setSuccess('Fichier téléchargé avec succès !');
    
    // Effacer le message de succès après 3 secondes
    setTimeout(() => {
      setSuccess(null);
    }, 3000);
  };

  /**
   * Gérer les erreurs de téléchargement
   * @param {string} errorMessage - Message d'erreur
   */
  const handleUploadError = (errorMessage) => {
    setError(errorMessage);
    
    // Effacer le message d'erreur après 5 secondes
    setTimeout(() => {
      setError(null);
    }, 5000);
  };

  /**
   * Confirmer la suppression d'un fichier
   * @param {Object} file - Fichier à supprimer
   */
  const confirmDelete = (file) => {
    setSelectedFile(file);
    setIsDeleting(true);
  };

  /**
   * Supprimer un fichier
   */
  const deleteFile = async () => {
    if (!selectedFile) return;
    
    try {
      await fileService.deleteFile(selectedFile._id);
      
      // Mettre à jour la liste des fichiers
      setFiles(prevFiles => prevFiles.filter(file => file._id !== selectedFile._id));
      
      setSuccess('Fichier supprimé avec succès !');
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de la suppression du fichier:', err);
      setError('Impossible de supprimer le fichier. Veuillez réessayer.');
      
      // Effacer le message d'erreur après 5 secondes
      setTimeout(() => {
        setError(null);
      }, 5000);
    } finally {
      setIsDeleting(false);
      setSelectedFile(null);
    }
  };

  /**
   * Annuler la suppression
   */
  const cancelDelete = () => {
    setIsDeleting(false);
    setSelectedFile(null);
  };

  /**
   * Formater la date
   * @param {string} dateString - Date au format ISO
   * @returns {string} - Date formatée
   */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  /**
   * Formater la taille du fichier
   * @param {number} bytes - Taille en octets
   * @returns {string} - Taille formatée
   */
  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    
    const sizes = ['octets', 'Ko', 'Mo', 'Go', 'To'];
    if (bytes === 0) return '0 octet';
    
    const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)), 10);
    if (i === 0) return `${bytes} ${sizes[i]}`;
    
    return `${(bytes / (1024 ** i)).toFixed(2)} ${sizes[i]}`;
  };

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Mes fichiers STL</h1>
        <button
          onClick={() => setShowUploader(!showUploader)}
          className="px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          {showUploader ? 'Annuler' : 'Télécharger un fichier'}
        </button>
      </div>

      {/* Messages d'erreur et de succès */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-500">⚠️</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-green-500">✓</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Uploader de fichier */}
      {showUploader && (
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Télécharger un nouveau fichier STL</h2>
          <FileUploader
            onFileUploaded={handleFileUploaded}
            onError={handleUploadError}
          />
        </div>
      )}

      {/* Liste des fichiers */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement de vos fichiers...</p>
            </div>
          </div>
        ) : files.length === 0 ? (
          <div className="p-6 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">Aucun fichier</h3>
            <p className="mt-1 text-gray-500">
              Vous n'avez pas encore téléchargé de fichiers STL.
            </p>
            <button
              onClick={() => setShowUploader(true)}
              className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Télécharger votre premier fichier
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nom
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date de téléchargement
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Taille
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {files.map((file) => (
                  <tr key={file._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-gray-100 rounded-md">
                          <svg className="h-6 w-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                          </svg>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {file.originalName || file.filename}
                          </div>
                          <div className="text-sm text-gray-500">
                            {file.dimensions ? 
                              `${file.dimensions.x.toFixed(2)} × ${file.dimensions.y.toFixed(2)} × ${file.dimensions.z.toFixed(2)} mm` : 
                              'Dimensions non disponibles'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(file.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatFileSize(file.size)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/configurator`}
                        state={{ fileId: file._id }}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Utiliser
                      </Link>
                      <button
                        onClick={() => confirmDelete(file)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de confirmation de suppression */}
      {isDeleting && selectedFile && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 mt-4">Confirmer la suppression</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500">
                  Êtes-vous sûr de vouloir supprimer le fichier "{selectedFile.originalName || selectedFile.filename}" ? Cette action est irréversible.
                </p>
              </div>
              <div className="flex justify-center mt-4 space-x-4">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={deleteFile}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilesPage;
