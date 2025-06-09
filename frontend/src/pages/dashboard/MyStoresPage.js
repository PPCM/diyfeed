/**
 * Page de gestion des boutiques du vendeur
 * Permet aux vendeurs de gérer leurs boutiques sur la plateforme
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storeService } from '../../services/api.service';
import notificationService from '../../services/notification.service';
import { useAuth } from '../../context/AuthContext';
import StoreLogo from '../../components/common/StoreLogo';

/**
 * Composant de la page de gestion des boutiques du vendeur
 * @returns {JSX.Element} - Composant page de gestion des boutiques
 */
const MyStoresPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const specialtyInputRef = useRef(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
    address: {
      street: '',
      city: '',
      zipCode: '',
      country: ''
    },
    specialties: []
  });
  const [formErrors, setFormErrors] = useState({});
  const [success, setSuccess] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Charger les boutiques du vendeur au chargement de la page
  useEffect(() => {
    fetchMyStores();
  }, []);

  /**
   * Récupérer les boutiques du vendeur connecté
   */
  const fetchMyStores = async () => {
    try {
      setLoading(true);
      
      const response = await storeService.getMyStores();
      
      if (response.success) {
        setStores(response.data);
      } else {
        notificationService.error(response.message || 'Erreur lors du chargement des boutiques');
      }
      
      setLoading(false);
    } catch (error) {
      notificationService.error('Erreur lors du chargement des boutiques');
      setLoading(false);
      console.error(error);
    }
  };

  /**
   * Gérer la soumission du formulaire de création de boutique
   * @param {Event} e - Événement de soumission
   */
  const handleCreateStore = async (e) => {
    e.preventDefault();
    
    // Valider le formulaire
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Le nom est requis';
    if (!formData.description.trim()) errors.description = 'La description est requise';
    if (!formData.contactEmail.trim()) errors.contactEmail = 'L\'email de contact est requis';
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setLoading(true);
      
      // Générer un slug à partir du nom de la boutique
      const storeDataWithSlug = {
        ...formData,
        slug: formData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      };
      
      const response = await storeService.createStore(storeDataWithSlug);
      
      if (response.success) {
        setStores([...stores, response.data]);
        setShowCreateModal(false);
        setFormData({
          name: '',
          description: '',
          contactEmail: '',
          contactPhone: '',
          address: {
            street: '',
            city: '',
            zipCode: '',
            country: ''
          },
          specialties: []
        });
        notificationService.success('Boutique créée avec succès');
      } else {
        notificationService.error(response.message || 'Erreur lors de la création de la boutique');
      }
      
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error(error);
      notificationService.error('Erreur lors de la création de la boutique');
    }
  };

  /**
   * Supprimer une boutique
   * @param {string} storeId - ID de la boutique à supprimer
   */
  const handleDeleteStore = async (storeId) => {
    try {
      setLoading(true);
      const response = await storeService.deleteStore(storeId);
      
      if (response.success) {
        setStores(stores.filter(store => store._id !== storeId));
        setShowDeleteModal(false);
        setSelectedStore(null);
        notificationService.success('Boutique supprimée avec succès');
      } else {
        notificationService.error(response.message || 'Erreur lors de la suppression de la boutique');
      }
      
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error(error);
      notificationService.error('Erreur lors de la suppression de la boutique');
    }
  };

  /**
   * Gérer les changements dans le formulaire
   * @param {Event} e - Événement de changement
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
    
    // Effacer l'erreur pour ce champ
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: null
      });
    }
  };

  /**
   * Gérer l'ajout d'une spécialité
   */
  const handleAddSpecialty = () => {
    const specialty = specialtyInputRef.current.value.trim();
    
    if (specialty && !formData.specialties.includes(specialty)) {
      setFormData({
        ...formData,
        specialties: [...formData.specialties, specialty]
      });
      specialtyInputRef.current.value = '';
    }
  };

  /**
   * Gérer la suppression d'une spécialité
   * @param {string} specialty - Spécialité à supprimer
   */
  const handleRemoveSpecialty = (specialty) => {
    setFormData({
      ...formData,
      specialties: formData.specialties.filter(s => s !== specialty)
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Mes Boutiques</h1>
        {user && user.role === 'vendor' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            disabled={stores.length >= 3}
          >
            {stores.length >= 3 ? 'Limite de 3 boutiques atteinte' : 'Créer une boutique'}
          </button>
        )}
      </div>

      {/* Message de succès */}
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">
          {success}
        </div>
      )}

      {/* Affichage des boutiques */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : stores.length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Vous n'avez pas encore de boutique</h2>
          <p className="text-gray-600 mb-4">Créez votre première boutique pour commencer à vendre vos services d'impression 3D</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Créer une boutique
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map(store => (
            <div key={store._id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="h-40 bg-gray-200 relative">
                <StoreLogo 
                  logo={store.logo} 
                  alt={`Logo ${store.name}`}
                  className="w-20 h-20 absolute bottom-0 left-4 transform translate-y-1/2 rounded-full border-4 border-white object-cover"
                  size={80}
                />
                {store.isVerified && (
                  <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                    Vérifié
                  </div>
                )}
              </div>
              <div className="pt-12 px-4 pb-4">
                <h3 className="text-xl font-semibold text-gray-800">{store.name}</h3>
                <p className="text-gray-600 text-sm mb-2">
                  {store.address ? `${store.address.city || ''}, ${store.address.country || ''}` : 'Adresse non spécifiée'}
                </p>
                <div className="flex items-center mb-3">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className={`w-4 h-4 ${store.rating && i < Math.floor(store.rating.average) ? 'fill-current' : 'text-gray-300'}`} viewBox="0 0 20 20">
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-gray-600 text-sm ml-1">
                    {store.rating ? `${store.rating.average.toFixed(1)} (${store.rating.count} avis)` : '0.0 (0 avis)'}
                  </span>
                </div>
                <p className="text-gray-700 text-sm mb-4 line-clamp-2">{store.description}</p>
                <div className="flex flex-wrap gap-1 mb-4">
                  {store.specialties && Array.isArray(store.specialties) && store.specialties.length > 0 ? (
                    store.specialties.map((specialty, index) => (
                      <span key={index} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                        {specialty}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 text-xs">Aucune spécialité</span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <Link
                    to={`/dashboard/stores/${store._id}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Gérer
                  </Link>
                  <button
                    onClick={() => {
                      setSelectedStore(store);
                      setShowDeleteModal(true);
                    }}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Modal de création de boutique */}
      {showCreateModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowCreateModal(false)}></div>
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-3xl relative z-10 max-h-90vh overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Créer une nouvelle boutique</h2>
            
            <form onSubmit={handleCreateStore} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                    Nom de la boutique *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${formErrors.name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    placeholder="Ma boutique d'impression 3D"
                  />
                  {formErrors.name && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>
                  )}
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
                    Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${formErrors.description ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    rows="3"
                    placeholder="Décrivez brièvement votre boutique et les services que vous proposez"
                  ></textarea>
                  {formErrors.description && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.description}</p>
                  )}
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="text-gray-700 text-sm font-bold mb-2">Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="contactEmail">
                      Email *
                    </label>
                    <input
                      type="email"
                      id="contactEmail"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        formErrors.contactEmail ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'
                      }`}
                      placeholder="contact@exemple.com"
                    />
                    {formErrors.contactEmail && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.contactEmail}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="contactPhone">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      id="contactPhone"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                      placeholder="+33 6 12 34 56 78"
                    />
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="text-gray-700 text-sm font-bold mb-2">Adresse</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <input
                      type="text"
                      name="address.street"
                      value={formData.address ? formData.address.street : ''}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 mb-2"
                      placeholder="Rue"
                    />
                    <input
                      type="text"
                      name="address.city"
                      value={formData.address ? formData.address.city : ''}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                      placeholder="Ville"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      name="address.zipCode"
                      value={formData.address ? formData.address.zipCode : ''}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 mb-2"
                      placeholder="Code postal"
                    />
                    <input
                      type="text"
                      name="address.country"
                      value={formData.address ? formData.address.country : ''}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                      placeholder="Pays"
                    />
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Spécialités
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.specialties.map((specialty, index) => (
                    <div key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded flex items-center">
                      {specialty}
                      <button
                        type="button"
                        onClick={() => handleRemoveSpecialty(specialty)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex">
                  <input
                    type="text"
                    name="specialty"
                    ref={specialtyInputRef}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                    placeholder="Ajouter une spécialité"
                  />
                  <button
                    type="button"
                    onClick={handleAddSpecialty}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-r-lg transition-colors"
                  >
                    Ajouter
                  </button>
                </div>
              </div>
              
              <div className="flex justify-end mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors mr-2"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Créer la boutique
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Modal de confirmation de suppression */}
      {showDeleteModal && selectedStore && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Confirmer la suppression</h2>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer la boutique <span className="font-semibold">{selectedStore.name}</span> ? Cette action est irréversible.
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors mr-2"
                >
                  Annuler
                </button>
                <button
                  onClick={() => handleDeleteStore(selectedStore._id)}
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

export default MyStoresPage;
