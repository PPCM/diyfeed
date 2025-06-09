/**
 * Page de gestion des produits du vendeur
 * Permet aux vendeurs de gérer leurs produits sur la plateforme
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Composant de la page de gestion des produits du vendeur
 * @returns {JSX.Element} - Composant page de gestion des produits
 */
const VendorProductsPage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [filters, setFilters] = useState({
    store: '',
    status: '',
    search: ''
  });

  // Charger les produits et les boutiques du vendeur au chargement de la page
  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Récupérer les produits et les boutiques du vendeur
   */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Dans un environnement réel, ces données proviendraient de l'API
      // Pour l'instant, nous utilisons des données fictives
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Données fictives pour les boutiques
      const mockStores = [
        {
          _id: 's1',
          name: 'Impression 3D Pro',
          slug: 'impression-3d-pro',
          isVerified: true
        },
        {
          _id: 's2',
          name: 'Modèles Architecturaux 3D',
          slug: 'modeles-architecturaux-3d',
          isVerified: false
        }
      ];
      
      // Données fictives pour les produits
      const mockProducts = [
        {
          _id: 'p1',
          name: 'Impression FDM Standard',
          slug: 'impression-fdm-standard',
          description: 'Service d\'impression 3D standard en FDM pour prototypes et petites séries',
          price: 25,
          category: 'Impression 3D',
          materials: ['PLA', 'ABS', 'PETG'],
          finishings: ['Brut', 'Poncé', 'Peint'],
          store: {
            _id: 's1',
            name: 'Impression 3D Pro'
          },
          isApproved: true,
          approvalStatus: 'approved',
          createdAt: '2024-12-20T14:30:00Z'
        },
        {
          _id: 'p2',
          name: 'Impression SLA Haute Précision',
          slug: 'impression-sla-haute-precision',
          description: 'Service d\'impression 3D haute précision en SLA pour modèles détaillés',
          price: 45,
          category: 'Impression 3D',
          materials: ['Résine standard', 'Résine flexible', 'Résine transparente'],
          finishings: ['Brut', 'Poncé', 'Peint'],
          store: {
            _id: 's1',
            name: 'Impression 3D Pro'
          },
          isApproved: true,
          approvalStatus: 'approved',
          createdAt: '2024-12-22T10:15:00Z'
        },
        {
          _id: 'p3',
          name: 'Maquette Architecturale',
          slug: 'maquette-architecturale',
          description: 'Service de création de maquettes architecturales imprimées en 3D',
          price: 120,
          category: 'Architecture',
          materials: ['PLA', 'Résine', 'Composite'],
          finishings: ['Brut', 'Peint', 'Détaillé'],
          store: {
            _id: 's2',
            name: 'Modèles Architecturaux 3D'
          },
          isApproved: false,
          approvalStatus: 'pending',
          createdAt: '2025-01-05T09:45:00Z'
        }
      ];
      
      setStores(mockStores);
      setProducts(mockProducts);
      setLoading(false);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      setLoading(false);
      console.error(err);
    }
  };

  /**
   * Gérer la suppression d'un produit
   */
  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    
    try {
      // Simuler la suppression d'un produit
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Retirer le produit de la liste (simulation)
      setProducts(products.filter(product => product._id !== selectedProduct._id));
      setShowDeleteModal(false);
      setSelectedProduct(null);
      setSuccess('Produit supprimé avec succès');
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression du produit');
      console.error(err);
    }
  };

  /**
   * Filtrer les produits en fonction des critères
   * @returns {Array} - Produits filtrés
   */
  const filteredProducts = () => {
    return products.filter(product => {
      // Filtre par boutique
      if (filters.store && product.store._id !== filters.store) {
        return false;
      }
      
      // Filtre par statut d'approbation
      if (filters.status) {
        if (filters.status === 'approved' && !product.isApproved) {
          return false;
        }
        if (filters.status === 'pending' && product.isApproved) {
          return false;
        }
      }
      
      // Filtre par recherche
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return (
          product.name.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower) ||
          product.category.toLowerCase().includes(searchLower)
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
      store: '',
      status: '',
      search: ''
    });
  };

  /**
   * Obtenir la classe CSS pour le badge de statut
   * @param {string} status - Statut d'approbation
   * @returns {string} - Classe CSS
   */
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Mes Produits</h1>
        <Link
          to="/dashboard/products/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Ajouter un produit
        </Link>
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
            <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="store">
              Boutique
            </label>
            <select
              id="store"
              name="store"
              value={filters.store}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">Toutes les boutiques</option>
              {stores.map(store => (
                <option key={store._id} value={store._id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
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
              <option value="approved">Approuvé</option>
              <option value="pending">En attente</option>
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
              placeholder="Rechercher..."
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

      {/* Liste des produits */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredProducts().length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Aucun produit trouvé</h2>
          <p className="text-gray-600 mb-4">
            {filters.store || filters.status || filters.search
              ? 'Aucun produit ne correspond à vos critères de recherche'
              : 'Vous n\'avez pas encore de produits'}
          </p>
          {(filters.store || filters.status || filters.search) && (
            <button
              onClick={resetFilters}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors mr-2"
            >
              Réinitialiser les filtres
            </button>
          )}
          <Link
            to="/dashboard/products/new"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Ajouter un produit
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produit
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Boutique
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prix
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
              {filteredProducts().map(product => (
                <tr key={product._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.category}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{product.store.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{product.price} €</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(product.approvalStatus)}`}>
                      {product.approvalStatus === 'approved' ? 'Approuvé' : 
                       product.approvalStatus === 'pending' ? 'En attente' : 
                       product.approvalStatus === 'rejected' ? 'Rejeté' : 'Inconnu'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(product.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      to={`/dashboard/products/${product._id}`}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Modifier
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedProduct(product);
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

      {/* Modal de confirmation de suppression */}
      {showDeleteModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Confirmer la suppression</h2>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer le produit <span className="font-semibold">{selectedProduct.name}</span> ? Cette action est irréversible.
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedProduct(null);
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors mr-2"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteProduct}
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

export default VendorProductsPage;
