/**
 * Page d'administration des produits/services
 * Permet aux administrateurs de gérer les services d'impression 3D
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../../services/api.service';

/**
 * Composant de la page d'administration des produits
 * @returns {JSX.Element} - Composant page d'administration des produits
 */
const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Charger les produits au chargement de la page
  useEffect(() => {
    fetchProducts();
  }, []);

  /**
   * Récupérer la liste des produits
   */
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Dans un environnement réel, ces données proviendraient de l'API
      // Pour l'instant, nous utilisons des données fictives
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Données fictives pour les produits
      const mockProducts = [
        {
          _id: 'p1',
          name: 'Impression 3D FDM Standard',
          description: 'Service d\'impression 3D par dépôt de filament fondu (FDM) pour des pièces fonctionnelles et abordables.',
          category: 'impression',
          imageUrl: '/uploads/products/fdm-standard.jpg',
          basePrice: 0.15,
          priceUnit: 'cm3',
          minOrderQuantity: 1,
          leadTimeMin: 2,
          leadTimeMax: 5,
          isActive: true,
          materials: [
            { name: 'PLA', priceMultiplier: 1.0 },
            { name: 'ABS', priceMultiplier: 1.2 },
            { name: 'PETG', priceMultiplier: 1.3 }
          ],
          finishings: [
            { name: 'Brut', priceMultiplier: 1.0 },
            { name: 'Poncé', priceMultiplier: 1.5 }
          ],
          createdAt: '2025-04-15T10:30:00Z'
        },
        {
          _id: 'p2',
          name: 'Impression 3D SLA Haute Précision',
          description: 'Service d\'impression 3D par stéréolithographie (SLA) pour des pièces détaillées et précises.',
          category: 'impression',
          imageUrl: '/uploads/products/sla-precision.jpg',
          basePrice: 0.35,
          priceUnit: 'cm3',
          minOrderQuantity: 1,
          leadTimeMin: 3,
          leadTimeMax: 7,
          isActive: true,
          materials: [
            { name: 'Résine standard', priceMultiplier: 1.0 },
            { name: 'Résine transparente', priceMultiplier: 1.4 },
            { name: 'Résine flexible', priceMultiplier: 1.6 }
          ],
          finishings: [
            { name: 'Brut', priceMultiplier: 1.0 },
            { name: 'Poncé', priceMultiplier: 1.3 },
            { name: 'Poli', priceMultiplier: 1.8 }
          ],
          createdAt: '2025-04-18T14:45:00Z'
        },
        {
          _id: 'p3',
          name: 'Finition Professionnelle',
          description: 'Service de finition professionnelle pour vos pièces imprimées en 3D.',
          category: 'finition',
          imageUrl: '/uploads/products/finishing.jpg',
          basePrice: 25.00,
          priceUnit: 'heure',
          minOrderQuantity: 1,
          leadTimeMin: 2,
          leadTimeMax: 4,
          isActive: true,
          materials: [],
          finishings: [
            { name: 'Peinture acrylique', priceMultiplier: 1.0 },
            { name: 'Peinture métallisée', priceMultiplier: 1.5 },
            { name: 'Revêtement époxy', priceMultiplier: 2.0 }
          ],
          createdAt: '2025-04-20T09:15:00Z'
        },
        {
          _id: 'p4',
          name: 'Conception 3D Sur Mesure',
          description: 'Service de conception 3D sur mesure par nos experts pour réaliser vos idées.',
          category: 'conception',
          imageUrl: '/uploads/products/design.jpg',
          basePrice: 45.00,
          priceUnit: 'heure',
          minOrderQuantity: 2,
          leadTimeMin: 5,
          leadTimeMax: 10,
          isActive: true,
          materials: [],
          finishings: [],
          createdAt: '2025-04-25T11:30:00Z'
        },
        {
          _id: 'p5',
          name: 'Impression 3D Multi-Couleurs',
          description: 'Service d\'impression 3D en plusieurs couleurs pour des pièces visuellement attrayantes.',
          category: 'impression',
          imageUrl: '/uploads/products/multicolor.jpg',
          basePrice: 0.40,
          priceUnit: 'cm3',
          minOrderQuantity: 1,
          leadTimeMin: 4,
          leadTimeMax: 8,
          isActive: false,
          materials: [
            { name: 'PLA Multi', priceMultiplier: 1.0 },
            { name: 'PETG Multi', priceMultiplier: 1.3 }
          ],
          finishings: [
            { name: 'Brut', priceMultiplier: 1.0 },
            { name: 'Poncé', priceMultiplier: 1.4 }
          ],
          createdAt: '2025-05-02T16:20:00Z'
        }
      ];
      
      setProducts(mockProducts);
    } catch (err) {
      console.error('Erreur lors du chargement des produits:', err);
      setError('Impossible de charger les produits. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filtrer les produits en fonction du terme de recherche et de la catégorie
   * @returns {Array} - Liste des produits filtrés
   */
  const filteredProducts = products.filter(product => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (
      product.name.toLowerCase().includes(searchLower) ||
      product.description.toLowerCase().includes(searchLower)
    );
    
    const matchesCategory = categoryFilter ? product.category === categoryFilter : true;
    
    return matchesSearch && matchesCategory;
  });

  /**
   * Obtenir les catégories uniques
   * @returns {Array} - Liste des catégories uniques
   */
  const uniqueCategories = [...new Set(products.map(product => product.category))];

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
      year: 'numeric'
    }).format(date);
  };

  /**
   * Traduire la catégorie
   * @param {string} category - Catégorie en anglais
   * @returns {string} - Catégorie traduite en français
   */
  const translateCategory = (category) => {
    switch (category) {
      case 'impression':
        return 'Impression 3D';
      case 'finition':
        return 'Finition';
      case 'conception':
        return 'Conception';
      case 'autre':
        return 'Autre';
      default:
        return category;
    }
  };

  /**
   * Traduire l'unité de prix
   * @param {string} unit - Unité de prix en anglais
   * @returns {string} - Unité de prix traduite en français
   */
  const translatePriceUnit = (unit) => {
    switch (unit) {
      case 'cm3':
        return 'cm³';
      case 'cm2':
        return 'cm²';
      case 'unité':
        return 'unité';
      case 'heure':
        return 'heure';
      default:
        return unit;
    }
  };

  /**
   * Ouvrir la modal de suppression
   * @param {Object} product - Produit à supprimer
   */
  const openDeleteModal = (product) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  /**
   * Supprimer un produit
   */
  const deleteProduct = async () => {
    if (!selectedProduct) return;
    
    try {
      setProcessing(true);
      
      // Simuler un appel API (à remplacer par un vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour la liste des produits
      setProducts(prevProducts => prevProducts.filter(product => product._id !== selectedProduct._id));
      
      setSuccess(`Le produit "${selectedProduct.name}" a été supprimé avec succès.`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de la suppression du produit:', err);
      setError('Impossible de supprimer le produit. Veuillez réessayer.');
    } finally {
      setProcessing(false);
      setShowDeleteModal(false);
      setSelectedProduct(null);
    }
  };

  /**
   * Changer le statut d'un produit (actif/inactif)
   * @param {string} productId - ID du produit
   * @param {boolean} isActive - Nouveau statut
   */
  const toggleProductStatus = async (productId, isActive) => {
    try {
      // Simuler un appel API (à remplacer par un vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mettre à jour la liste des produits
      setProducts(prevProducts => prevProducts.map(product => {
        if (product._id === productId) {
          return { ...product, isActive };
        }
        return product;
      }));
      
      setSuccess(`Le statut du produit a été modifié avec succès.`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de la modification du statut du produit:', err);
      setError('Impossible de modifier le statut du produit. Veuillez réessayer.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des produits...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Gestion des produits</h1>
        <Link
          to="/admin/products/new"
          className="px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Ajouter un produit
        </Link>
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
              placeholder="Rechercher un produit..."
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
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Toutes les catégories</option>
            {uniqueCategories.map((category) => (
              <option key={category} value={category}>
                {translateCategory(category)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Liste des produits */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div
              key={product._id}
              className={`bg-white overflow-hidden shadow rounded-lg transition-all ${product.isActive ? '' : 'opacity-70'}`}
            >
              <div className="h-48 bg-gray-200 overflow-hidden relative">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <svg className="h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {product.isActive ? 'Actif' : 'Inactif'}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                    {product.name}
                  </h3>
                  <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {translateCategory(product.category)}
                  </span>
                </div>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {product.description}
                </p>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-primary-600 font-medium">
                    {product.basePrice.toFixed(2)} € / {translatePriceUnit(product.priceUnit)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {formatDate(product.createdAt)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {product.materials && product.materials.length > 0 && (
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                      {product.materials.length} matériaux
                    </span>
                  )}
                  {product.finishings && product.finishings.length > 0 && (
                    <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">
                      {product.finishings.length} finitions
                    </span>
                  )}
                  <span className="text-xs bg-gray-50 text-gray-700 px-2 py-1 rounded">
                    Délai: {product.leadTimeMin}-{product.leadTimeMax} jours
                  </span>
                </div>
                <div className="flex justify-between">
                  <div>
                    <button
                      onClick={() => toggleProductStatus(product._id, !product.isActive)}
                      className={`mr-2 px-3 py-1 text-xs font-medium rounded ${product.isActive ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}
                    >
                      {product.isActive ? 'Désactiver' : 'Activer'}
                    </button>
                    <button
                      onClick={() => openDeleteModal(product)}
                      className="px-3 py-1 text-xs font-medium rounded bg-red-50 text-red-700 hover:bg-red-100"
                    >
                      Supprimer
                    </button>
                  </div>
                  <Link
                    to={`/admin/products/${product._id}/edit`}
                    className="px-3 py-1 text-xs font-medium rounded bg-primary-50 text-primary-700 hover:bg-primary-100"
                  >
                    Modifier
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">Aucun produit trouvé</h3>
            <p className="mt-1 text-gray-500">
              {searchTerm || categoryFilter ? 'Aucun produit ne correspond à vos critères de recherche.' : 'Aucun produit n\'a été créé pour le moment.'}
            </p>
            {(searchTerm || categoryFilter) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('');
                }}
                className="mt-4 text-sm font-medium text-primary-600 hover:text-primary-500"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal de suppression */}
      {showDeleteModal && selectedProduct && (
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
                  Êtes-vous sûr de vouloir supprimer le produit "{selectedProduct.name}" ? Cette action est irréversible.
                </p>
              </div>
              <div className="flex justify-center mt-4 space-x-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={deleteProduct}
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

export default AdminProductsPage;
