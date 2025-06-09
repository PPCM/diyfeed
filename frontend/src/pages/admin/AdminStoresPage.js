/**
 * Page d'administration des boutiques
 * Permet aux administrateurs de gérer les boutiques sur la plateforme
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreLogo from '../../components/common/StoreLogo';

// Le logo par défaut est maintenant importé depuis assets/default-store-logo.js
import { storeService } from '../../services/api.service';
import notificationService from '../../services/notification.service';

/**
 * Composant de la page d'administration des boutiques
 * @returns {JSX.Element} - Composant page d'administration des boutiques
 */
const AdminStoresPage = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    verification: '',
    search: ''
  });

  // Charger les boutiques au chargement de la page
  useEffect(() => {
    fetchStores();
  }, []);

  /**
   * Récupérer les boutiques
   */
  const fetchStores = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Préparer les filtres pour l'API
      const apiFilters = {};
      
      if (filters.status) {
        apiFilters.isActive = filters.status === 'active';
      }
      
      if (filters.verification) {
        apiFilters.isVerified = filters.verification === 'verified';
      }
      
      if (filters.search) {
        apiFilters.search = filters.search;
      }
      
      const response = await storeService.getAllStores(apiFilters);
      
      if (response.success) {
        setStores(response.data);
      } else {
        setError(response.message || 'Erreur lors du chargement des boutiques');
        notificationService.error(response.message || 'Erreur lors du chargement des boutiques');
      }
      setLoading(false);
    } catch (err) {
      setError('Erreur lors du chargement des boutiques');
      setLoading(false);
      console.error(err);
      notificationService.error('Erreur lors du chargement des boutiques');
    }
  };

  /**
   * Vérifier une boutique
   */
  const handleVerifyStore = async () => {
    if (!selectedStore) return;
    
    try {
      setLoading(true);
      const newVerificationStatus = !selectedStore.isVerified;
      const response = await storeService.verifyStore(selectedStore._id, newVerificationStatus);
      
      if (response.success) {
        // Mettre à jour le statut de vérification dans la liste
        const updatedStores = stores.map(store => {
          if (store._id === selectedStore._id) {
            return { ...store, isVerified: newVerificationStatus };
          }
          return store;
        });
        
        setStores(updatedStores);
        setShowVerifyModal(false);
        setSelectedStore(null);
        notificationService.success(`La boutique a été ${newVerificationStatus ? 'vérifiée' : 'dévérifiée'} avec succès`);
      } else {
        setError(response.message || 'Erreur lors de la vérification de la boutique');
        notificationService.error(response.message || 'Erreur lors de la vérification de la boutique');
      }
      
      setLoading(false);
    } catch (err) {
      setError('Erreur lors de la vérification de la boutique');
      setLoading(false);
      console.error(err);
      notificationService.error('Erreur lors de la vérification de la boutique');
    }
  };

  /**
   * Supprimer une boutique
   */
  const handleDeleteStore = async () => {
    if (!selectedStore) return;
    
    try {
      setLoading(true);
      const response = await storeService.deleteStore(selectedStore._id);
      
      if (response.success) {
        // Retirer la boutique de la liste
        setStores(stores.filter(store => store._id !== selectedStore._id));
        setShowDeleteModal(false);
        setSelectedStore(null);
        notificationService.success('Boutique supprimée avec succès');
      } else {
        setError(response.message || 'Erreur lors de la suppression de la boutique');
        notificationService.error(response.message || 'Erreur lors de la suppression de la boutique');
      }
      
      setLoading(false);
    } catch (err) {
      setError('Erreur lors de la suppression de la boutique');
      setLoading(false);
      console.error(err);
      notificationService.error('Erreur lors de la suppression de la boutique');
    }
  };

  /**
   * Activer/désactiver une boutique
   * @param {Object} store - Boutique à activer/désactiver
   */
  const handleToggleActive = async (store) => {
    try {
      // Simuler l'activation/désactivation d'une boutique
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour la boutique dans la liste (simulation)
      const updatedStores = stores.map(s => {
        if (s._id === store._id) {
          return {
            ...s,
            isActive: !s.isActive
          };
        }
        return s;
      });
      
      setStores(updatedStores);
      setSuccess(`Boutique ${store.isActive ? 'désactivée' : 'activée'} avec succès`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Erreur lors de l\'activation/désactivation de la boutique');
      console.error(err);
      notificationService.error('Erreur lors de l\'activation/désactivation de la boutique');
    }
  };

  /**
   * Filtrer les boutiques en fonction des critères
   * @returns {Array} - Boutiques filtrées
   */
  const filteredStores = () => {
    return stores.filter(store => {
      // Filtre par statut d'activation
      if (filters.status === 'active' && !store.isActive) {
        return false;
      }
      if (filters.status === 'inactive' && store.isActive) {
        return false;
      }
      
      // Filtre par statut de vérification
      if (filters.verification === 'verified' && !store.isVerified) {
        return false;
      }
      if (filters.verification === 'unverified' && store.isVerified) {
        return false;
      }
      
      // Filtre par recherche
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return (
          store.name.toLowerCase().includes(searchLower) ||
          store.description.toLowerCase().includes(searchLower) ||
          store.owner.name.toLowerCase().includes(searchLower) ||
          store.owner.email.toLowerCase().includes(searchLower)
        );
      }
      
      return true;
    });
  };

  /**
   * Gérer les changements de filtres
   * @param {Event} e - Événement de changement
   */
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  /**
   * Réinitialiser les filtres
   */
  const resetFilters = () => {
    setFilters({
      status: '',
      verification: '',
      search: ''
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Gestion des boutiques</h1>
      </div>

      {/* Message de succès */}
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">
          {success}
        </div>
      )}

      {/* Message d'erreur */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          {error}
        </div>
      )}

      {/* Filtres */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="status">
              Statut
            </label>
            <select
              id="status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actives</option>
              <option value="inactive">Inactives</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="verification">
              Vérification
            </label>
            <select
              id="verification"
              name="verification"
              value={filters.verification}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">Toutes</option>
              <option value="verified">Vérifiées</option>
              <option value="unverified">Non vérifiées</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="search">
              Recherche
            </label>
            <input
              type="text"
              id="search"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Nom, description, vendeur..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={resetFilters}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </div>

      {/* Liste des boutiques */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredStores().length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Aucune boutique trouvée</h2>
          <p className="text-gray-600 mb-4">
            {filters.status || filters.verification || filters.search
              ? 'Aucune boutique ne correspond à vos critères de recherche'
              : 'Aucune boutique n\'a été créée sur la plateforme'}
          </p>
          {(filters.status || filters.verification || filters.search) && (
            <button
              onClick={resetFilters}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Boutique
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Propriétaire
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produits
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date de création
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStores().map(store => (
                <tr key={store._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-12 h-12 overflow-hidden rounded-full mr-3 flex-shrink-0">
                        <StoreLogo 
                          logo={store.logo}
                          alt={`Logo ${store.name}`}
                          className="w-full h-full object-cover"
                          size={48}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{store.name}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">{store.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{store.owner.name}</div>
                    <div className="text-sm text-gray-500">{store.owner.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{store.productsCount}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-1">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${store.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {store.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${store.isVerified ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {store.isVerified ? 'Vérifiée' : 'Non vérifiée'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(store.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      to={`/admin/stores/${store._id}`}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      Détails
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedStore(store);
                        setShowVerifyModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      {store.isVerified ? 'Dévérifier' : 'Vérifier'}
                    </button>
                    <button
                      onClick={() => handleToggleActive(store)}
                      className={`${store.isActive ? 'text-orange-600 hover:text-orange-900' : 'text-green-600 hover:text-green-900'} mr-3`}
                    >
                      {store.isActive ? 'Désactiver' : 'Activer'}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedStore(store);
                        setShowDeleteModal(true);
                      }}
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

      {/* Modal de vérification */}
      {showVerifyModal && selectedStore && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                {selectedStore.isVerified ? 'Retirer la vérification' : 'Vérifier la boutique'}
              </h2>
              <p className="text-gray-600 mb-6">
                {selectedStore.isVerified
                  ? `Êtes-vous sûr de vouloir retirer le statut vérifié de la boutique "${selectedStore.name}" ?`
                  : `Êtes-vous sûr de vouloir vérifier la boutique "${selectedStore.name}" ?`}
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setShowVerifyModal(false);
                    setSelectedStore(null);
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors mr-2"
                >
                  Annuler
                </button>
                <button
                  onClick={handleVerifyStore}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de suppression */}
      {showDeleteModal && selectedStore && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Confirmer la suppression</h2>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer la boutique <span className="font-semibold">{selectedStore.name}</span> ? Cette action est irréversible et supprimera également tous les produits associés.
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedStore(null);
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors mr-2"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteStore}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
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

export default AdminStoresPage;
