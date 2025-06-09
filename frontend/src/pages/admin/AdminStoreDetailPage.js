/**
 * Page de détail d'une boutique pour les administrateurs
 * Permet aux administrateurs de voir et modifier les détails d'une boutique
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import StoreLogo from '../../components/common/StoreLogo';

// Le logo par défaut est maintenant importé depuis assets/default-store-logo.js

/**
 * Composant de la page de détail d'une boutique pour les administrateurs
 * @returns {JSX.Element} - Composant page de détail d'une boutique
 */
const AdminStoreDetailPage = () => {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isVerified: false,
    isActive: true,
    adminNotes: ''
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [storeProducts, setStoreProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Charger les détails de la boutique au chargement de la page
  useEffect(() => {
    if (storeId) {
      fetchStoreDetails();
      fetchStoreProducts();
    }
  }, [storeId]);

  /**
   * Récupérer les détails de la boutique
   */
  const fetchStoreDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Dans un environnement réel, ces données proviendraient de l'API
      // Pour l'instant, nous utilisons des données fictives
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Données fictives pour la boutique
      const mockStore = {
        _id: storeId,
        name: 'Impression 3D Pro',
        slug: 'impression-3d-pro',
        description: 'Services d\'impression 3D professionnels pour prototypes et petites séries',
        logo: null,
        owner: {
          _id: 'u1',
          name: 'Jean Dupont',
          email: 'jean.dupont@example.com',
          phone: '+33612345678'
        },
        isVerified: true,
        isActive: true,
        rating: { average: 4.7, count: 23 },
        specialties: ['FDM', 'SLA', 'Prototypage rapide'],
        address: {
          street: '123 Rue de l\'Innovation',
          city: 'Lyon',
          postalCode: '69000',
          country: 'France'
        },
        businessHours: {
          monday: { open: '09:00', close: '18:00' },
          tuesday: { open: '09:00', close: '18:00' },
          wednesday: { open: '09:00', close: '18:00' },
          thursday: { open: '09:00', close: '18:00' },
          friday: { open: '09:00', close: '18:00' },
          saturday: { open: '10:00', close: '16:00' },
          sunday: { open: '', close: '' }
        },
        createdAt: '2024-12-15T10:30:00Z',
        updatedAt: '2025-01-10T14:45:00Z',
        adminNotes: 'Boutique vérifiée le 10/01/2025. Documents commerciaux validés.'
      };
      
      setStore(mockStore);
      setFormData({
        name: mockStore.name,
        description: mockStore.description,
        isVerified: mockStore.isVerified,
        isActive: mockStore.isActive,
        adminNotes: mockStore.adminNotes || ''
      });
      setLoading(false);
    } catch (err) {
      setError('Erreur lors du chargement des détails de la boutique');
      setLoading(false);
      console.error(err);
    }
  };

  /**
   * Récupérer les produits de la boutique
   */
  const fetchStoreProducts = async () => {
    try {
      setLoadingProducts(true);
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Données fictives pour les produits
      const mockProducts = [
        {
          _id: 'p1',
          name: 'Impression FDM Standard',
          description: 'Impression 3D FDM standard pour prototypes',
          price: 25,
          image: '/uploads/products/default-product.png',
          isApproved: true,
          createdAt: '2025-01-20T10:30:00Z'
        },
        {
          _id: 'p2',
          name: 'Impression SLA Haute Précision',
          description: 'Impression 3D SLA haute précision pour modèles détaillés',
          price: 45,
          image: '/uploads/products/default-product.png',
          isApproved: true,
          createdAt: '2025-01-25T14:15:00Z'
        },
        {
          _id: 'p3',
          name: 'Post-traitement Avancé',
          description: 'Service de post-traitement pour impressions 3D',
          price: 15,
          image: '/uploads/products/default-product.png',
          isApproved: false,
          createdAt: '2025-02-05T09:45:00Z'
        }
      ];
      
      setStoreProducts(mockProducts);
      setLoadingProducts(false);
    } catch (err) {
      console.error('Erreur lors du chargement des produits', err);
      setLoadingProducts(false);
    }
  };

  /**
   * Gérer les changements de formulaire
   * @param {Event} e - Événement de changement
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  /**
   * Mettre à jour les détails de la boutique
   * @param {Event} e - Événement de soumission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Simuler la mise à jour des détails
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour la boutique (simulation)
      const updatedStore = {
        ...store,
        name: formData.name,
        description: formData.description,
        isVerified: formData.isVerified,
        isActive: formData.isActive,
        adminNotes: formData.adminNotes
      };
      
      setStore(updatedStore);
      setSuccess('Détails de la boutique mis à jour avec succès');
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Erreur lors de la mise à jour des détails de la boutique');
      console.error(err);
    }
  };

  /**
   * Supprimer la boutique
   */
  const handleDeleteStore = async () => {
    try {
      // Simuler la suppression de la boutique
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setShowDeleteModal(false);
      navigate('/admin/stores', { state: { success: 'Boutique supprimée avec succès' } });
    } catch (err) {
      setError('Erreur lors de la suppression de la boutique');
      console.error(err);
    }
  };

  /**
   * Approuver ou rejeter un produit
   * @param {string} productId - ID du produit
   * @param {boolean} approve - Approuver ou rejeter
   */
  const handleProductApproval = async (productId, approve) => {
    try {
      // Simuler l'approbation/rejet du produit
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour le produit dans la liste (simulation)
      const updatedProducts = storeProducts.map(product => {
        if (product._id === productId) {
          return {
            ...product,
            isApproved: approve
          };
        }
        return product;
      });
      
      setStoreProducts(updatedProducts);
      setSuccess(`Produit ${approve ? 'approuvé' : 'rejeté'} avec succès`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(`Erreur lors de l'${approve ? 'approbation' : 'rejet'} du produit`);
      console.error(err);
    }
  };

  /**
   * Formater une date
   * @param {string} dateString - Date au format string
   * @returns {string} - Date formatée
   */
  const formatDate = (dateString) => {
    const options = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          Boutique non trouvée
        </div>
        <button
          onClick={() => navigate('/admin/stores')}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Retour à la liste des boutiques
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Détails de la boutique</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => navigate('/admin/stores')}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Retour
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Supprimer
          </button>
        </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations générales */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Informations générales</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="name">
                    Nom de la boutique
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="slug">
                    Slug
                  </label>
                  <input
                    type="text"
                    id="slug"
                    value={store.slug}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                    disabled
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                  required
                ></textarea>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isVerified"
                    name="isVerified"
                    checked={formData.isVerified}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-gray-700 text-sm font-medium" htmlFor="isVerified">
                    Boutique vérifiée
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-gray-700 text-sm font-medium" htmlFor="isActive">
                    Boutique active
                  </label>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="adminNotes">
                  Notes administratives
                </label>
                <textarea
                  id="adminNotes"
                  name="adminNotes"
                  value={formData.adminNotes}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                ></textarea>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>

          {/* Produits de la boutique */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Produits de la boutique</h2>
            {loadingProducts ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : storeProducts.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <p className="text-gray-600">Cette boutique n'a pas encore de produits</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Produit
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
                    {storeProducts.map(product => (
                      <tr key={product._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <img className="h-10 w-10 rounded object-cover" src={product.image} alt={product.name} />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{product.name}</div>
                              <div className="text-sm text-gray-500 truncate max-w-xs">{product.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{product.price} €</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {product.isApproved ? 'Approuvé' : 'En attente'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(product.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {product.isApproved ? (
                            <button
                              onClick={() => handleProductApproval(product._id, false)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Rejeter
                            </button>
                          ) : (
                            <button
                              onClick={() => handleProductApproval(product._id, true)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Approuver
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Informations complémentaires */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Propriétaire</h2>
            <div className="flex items-center mb-4">
              <div className="bg-gray-200 rounded-full h-12 w-12 flex items-center justify-center text-gray-600 text-xl font-semibold">
                {store.owner.name.charAt(0)}
              </div>
              <div className="ml-4">
                <div className="text-sm font-medium text-gray-900">{store.owner.name}</div>
                <div className="text-sm text-gray-500">{store.owner.email}</div>
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Téléphone:</span> {store.owner.phone || 'Non renseigné'}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Adresse</h2>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Rue:</span> {store.address.street || 'Non renseignée'}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Ville:</span> {store.address.city || 'Non renseignée'}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Code postal:</span> {store.address.postalCode || 'Non renseigné'}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Pays:</span> {store.address.country || 'Non renseigné'}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Spécialités</h2>
            <div className="flex flex-wrap gap-2">
              {store.specialties && store.specialties.length > 0 ? (
                store.specialties.map((specialty, index) => (
                  <span key={index} className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                    {specialty}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-600">Aucune spécialité renseignée</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Statistiques</h2>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Note moyenne:</span> {store.rating.average} / 5 ({store.rating.count} avis)
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Date de création:</span> {formatDate(store.createdAt)}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Dernière mise à jour:</span> {formatDate(store.updatedAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de suppression */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Confirmer la suppression</h2>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer la boutique <span className="font-semibold">{store.name}</span> ? Cette action est irréversible et supprimera également tous les produits associés.
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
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

export default AdminStoreDetailPage;
