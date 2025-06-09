/**
 * Page d'administration des fichiers
 * Permet aux administrateurs de gérer les fichiers STL téléchargés par les clients
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fileService } from '../../services/api.service';

/**
 * Composant de la page d'administration des fichiers
 * @returns {JSX.Element} - Composant page d'administration des fichiers
 */
const AdminFilesPage = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Charger les fichiers au chargement de la page
  useEffect(() => {
    fetchFiles();
  }, []);

  /**
   * Récupérer la liste des fichiers
   */
  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Dans un environnement réel, ces données proviendraient de l'API
      // Pour l'instant, nous utilisons des données fictives
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Données fictives pour les fichiers
      const mockFiles = [
        {
          _id: 'f1',
          originalName: 'support-piece.stl',
          storagePath: '/uploads/files/support-piece-1234567890.stl',
          mimeType: 'model/stl',
          size: 2456789, // en octets
          user: {
            _id: 'u1',
            firstName: 'Jean',
            lastName: 'Dupont',
            email: 'jean.dupont@example.com'
          },
          status: 'validated',
          uploadedAt: '2025-05-25T10:30:00Z',
          dimensions: {
            x: 100,
            y: 50,
            z: 25
          },
          volume: 125,
          hasIssues: false,
          previewUrl: '/uploads/previews/support-piece-1234567890.png',
          associatedQuote: 'Q2505001'
        },
        {
          _id: 'f2',
          originalName: 'prototype-v2.stl',
          storagePath: '/uploads/files/prototype-v2-0987654321.stl',
          mimeType: 'model/stl',
          size: 3567890, // en octets
          user: {
            _id: 'u2',
            firstName: 'Marie',
            lastName: 'Martin',
            email: 'marie.martin@example.com'
          },
          status: 'validated',
          uploadedAt: '2025-05-23T14:15:00Z',
          dimensions: {
            x: 80,
            y: 40,
            z: 20
          },
          volume: 64,
          hasIssues: false,
          previewUrl: '/uploads/previews/prototype-v2-0987654321.png',
          associatedQuote: 'Q2505002'
        },
        {
          _id: 'f3',
          originalName: 'boitier-final.stl',
          storagePath: '/uploads/files/boitier-final-1357924680.stl',
          mimeType: 'model/stl',
          size: 4789012, // en octets
          user: {
            _id: 'u3',
            firstName: 'Pierre',
            lastName: 'Bernard',
            email: 'pierre.bernard@example.com'
          },
          status: 'issues',
          uploadedAt: '2025-04-18T09:45:00Z',
          dimensions: {
            x: 120,
            y: 60,
            z: 30
          },
          volume: 216,
          hasIssues: true,
          issueDetails: 'Le modèle présente des parois trop fines et des problèmes de manifold.',
          previewUrl: '/uploads/previews/boitier-final-1357924680.png',
          associatedQuote: 'Q2504003'
        },
        {
          _id: 'f4',
          originalName: 'figurine.stl',
          storagePath: '/uploads/files/figurine-2468013579.stl',
          mimeType: 'model/stl',
          size: 5678901, // en octets
          user: {
            _id: 'u4',
            firstName: 'Sophie',
            lastName: 'Petit',
            email: 'sophie.petit@example.com'
          },
          status: 'processing',
          uploadedAt: '2025-05-26T16:20:00Z',
          dimensions: null, // en cours de traitement
          volume: null, // en cours de traitement
          hasIssues: null, // en cours de traitement
          previewUrl: null, // en cours de traitement
          associatedQuote: 'Q2505004'
        },
        {
          _id: 'f5',
          originalName: 'lentille-optique.stl',
          storagePath: '/uploads/files/lentille-optique-9876543210.stl',
          mimeType: 'model/stl',
          size: 1234567, // en octets
          user: {
            _id: 'u5',
            firstName: 'Thomas',
            lastName: 'Durand',
            email: 'thomas.durand@example.com'
          },
          status: 'validated',
          uploadedAt: '2025-05-24T11:10:00Z',
          dimensions: {
            x: 40,
            y: 40,
            z: 10
          },
          volume: 16,
          hasIssues: false,
          previewUrl: '/uploads/previews/lentille-optique-9876543210.png',
          associatedQuote: 'Q2505005'
        }
      ];
      
      setFiles(mockFiles);
    } catch (err) {
      console.error('Erreur lors du chargement des fichiers:', err);
      setError('Impossible de charger les fichiers. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filtrer les fichiers en fonction du terme de recherche et du statut
   * @returns {Array} - Liste des fichiers filtrés
   */
  const filteredFiles = files.filter(file => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (
      file.originalName.toLowerCase().includes(searchLower) ||
      `${file.user.firstName} ${file.user.lastName}`.toLowerCase().includes(searchLower) ||
      file.user.email.toLowerCase().includes(searchLower) ||
      (file.associatedQuote && file.associatedQuote.toLowerCase().includes(searchLower))
    );
    
    const matchesStatus = statusFilter ? file.status === statusFilter : true;
    
    return matchesSearch && matchesStatus;
  });

  /**
   * Formater la date
   * @param {string} dateString - Date au format ISO
   * @returns {string} - Date formatée
   */
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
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
    if (bytes === 0) return '0 Octets';
    
    const k = 1024;
    const sizes = ['Octets', 'Ko', 'Mo', 'Go'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  /**
   * Obtenir la classe de badge en fonction du statut
   * @param {string} status - Statut du fichier
   * @returns {string} - Classe CSS pour le badge
   */
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'validated':
        return 'bg-green-100 text-green-800';
      case 'issues':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * Traduire le statut
   * @param {string} status - Statut du fichier en anglais
   * @returns {string} - Statut traduit en français
   */
  const translateStatus = (status) => {
    switch (status) {
      case 'processing':
        return 'En traitement';
      case 'validated':
        return 'Validé';
      case 'issues':
        return 'Problèmes';
      default:
        return status;
    }
  };

  /**
   * Ouvrir la modal de suppression
   * @param {Object} file - Fichier à supprimer
   */
  const openDeleteModal = (file) => {
    setSelectedFile(file);
    setShowDeleteModal(true);
  };

  /**
   * Supprimer un fichier
   */
  const deleteFile = async () => {
    if (!selectedFile) return;
    
    try {
      setProcessing(true);
      
      // Simuler un appel API (à remplacer par un vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour la liste des fichiers
      setFiles(prevFiles => prevFiles.filter(file => file._id !== selectedFile._id));
      
      setSuccess(`Le fichier "${selectedFile.originalName}" a été supprimé avec succès.`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de la suppression du fichier:', err);
      setError('Impossible de supprimer le fichier. Veuillez réessayer.');
    } finally {
      setProcessing(false);
      setShowDeleteModal(false);
      setSelectedFile(null);
    }
  };

  /**
   * Valider un fichier
   * @param {string} fileId - ID du fichier
   */
  const validateFile = async (fileId) => {
    try {
      // Simuler un appel API (à remplacer par un vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mettre à jour la liste des fichiers
      setFiles(prevFiles => prevFiles.map(file => {
        if (file._id === fileId) {
          return { ...file, status: 'validated', hasIssues: false };
        }
        return file;
      }));
      
      setSuccess(`Le fichier a été validé avec succès.`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de la validation du fichier:', err);
      setError('Impossible de valider le fichier. Veuillez réessayer.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des fichiers...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Gestion des fichiers</h1>
        <p className="mt-1 text-gray-600">
          Gérez les fichiers STL téléchargés par les clients.
        </p>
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
              <button
                className="mt-2 text-sm text-red-600 hover:text-red-500"
                onClick={() => setError(null)}
              >
                Fermer
              </button>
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
              <button
                className="mt-2 text-sm text-green-600 hover:text-green-500"
                onClick={() => setSuccess(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filtres */}
      <div className="mb-6 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        <div className="md:w-2/3">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher un fichier..."
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 pl-10"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div className="md:w-1/3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Tous les statuts</option>
            <option value="processing">En traitement</option>
            <option value="validated">Validés</option>
            <option value="issues">Avec problèmes</option>
          </select>
        </div>
      </div>

      {/* Liste des fichiers */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fichier
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Taille
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dimensions
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredFiles.length > 0 ? (
                filteredFiles.map((file) => (
                  <tr key={file._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-gray-100 rounded">
                          <svg className="h-6 w-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                          </svg>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {file.originalName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {file.associatedQuote || 'Aucun devis associé'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {file.user.firstName} {file.user.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {file.user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(file.uploadedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatFileSize(file.size)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {file.dimensions ? 
                        `${file.dimensions.x} × ${file.dimensions.y} × ${file.dimensions.z} mm` : 
                        'En traitement'
                      }
                      {file.volume && (
                        <div className="text-xs text-gray-400">
                          Volume: {file.volume} cm³
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(file.status)}`}>
                        {translateStatus(file.status)}
                      </span>
                      {file.hasIssues && (
                        <div className="text-xs text-red-500 mt-1">
                          Problèmes détectés
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/admin/files/${file._id}`}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Détails
                      </Link>
                      {file.status === 'issues' && (
                        <button
                          onClick={() => validateFile(file._id)}
                          className="text-green-600 hover:text-green-900 mr-4"
                        >
                          Valider
                        </button>
                      )}
                      <button
                        onClick={() => openDeleteModal(file)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                    {searchTerm || statusFilter ? 'Aucun fichier ne correspond à vos critères de recherche.' : 'Aucun fichier trouvé.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de suppression */}
      {showDeleteModal && selectedFile && (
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
                  Êtes-vous sûr de vouloir supprimer le fichier "{selectedFile.originalName}" ? Cette action est irréversible.
                </p>
                {selectedFile.associatedQuote && (
                  <p className="text-sm text-red-500 mt-2">
                    Attention : Ce fichier est associé au devis {selectedFile.associatedQuote}.
                  </p>
                )}
              </div>
              <div className="flex justify-center mt-4 space-x-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={deleteFile}
                  disabled={processing}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  {processing ? 'Suppression...' : 'Supprimer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFilesPage;
