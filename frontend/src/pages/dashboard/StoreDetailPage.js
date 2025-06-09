/**
 * Page de détail d'une boutique pour le vendeur
 * Permet au vendeur de gérer les détails de sa boutique
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { storeService } from '../../services/api.service';
import notificationService from '../../services/notification.service';
import StoreLogo from '../../components/common/StoreLogo';

// Composant de la page de détail d'une boutique
const StoreDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  // États
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [store, setStore] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState('');
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoRemoved, setLogoRemoved] = useState(false);
  
  // État du formulaire pour les modifications
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
    businessHours: {
      monday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      tuesday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      wednesday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      thursday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      friday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      saturday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      sunday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' }
    },
    logo: null,
    specialties: [],
    address: {
      street: '',
      city: '',
      zipCode: '',
      country: ''
    }
  });
  
  // Erreurs du formulaire
  const [formErrors, setFormErrors] = useState({});

  // Fonction pour normaliser les horaires d'ouverture
  const normalizeBusinessHours = (businessHours) => {
    const defaultHours = {
      monday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      tuesday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      wednesday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      thursday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      friday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      saturday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' },
      sunday: { isOpen: false, openMorning: '', closeMorning: '', openAfternoon: '', closeAfternoon: '' }
    };
    
    const normalizedBusinessHours = { ...defaultHours };
    
    if (businessHours) {
      // S'assurer que chaque jour a une structure valide
      Object.keys(defaultHours).forEach(day => {
        if (businessHours[day]) {
          // Vérifier si les données suivent l'ancien format (open/close) ou le nouveau format
          if ('open' in businessHours[day] || 'close' in businessHours[day]) {
            // Conversion de l'ancien format vers le nouveau format
            normalizedBusinessHours[day] = {
              isOpen: !!(businessHours[day].open || businessHours[day].close),
              openMorning: businessHours[day].open || '',
              closeMorning: businessHours[day].close || '',
              openAfternoon: '', 
              closeAfternoon: ''
            };
          } else {
            // Utiliser le nouveau format s'il existe déjà
            normalizedBusinessHours[day] = {
              isOpen: businessHours[day].isOpen !== undefined ? businessHours[day].isOpen : false,
              openMorning: businessHours[day].openMorning || '',
              closeMorning: businessHours[day].closeMorning || '',
              openAfternoon: businessHours[day].openAfternoon || '',
              closeAfternoon: businessHours[day].closeAfternoon || ''
            };
          }
        }
      });
    }
    
    return normalizedBusinessHours;
  };

  // Fonction pour récupérer les données de la boutique
  const fetchStoreData = async () => {
    setLoading(true);
    try {
      // Vérifier l'ID avant l'appel pour débogage
      console.log('ID de la boutique:', id);
      
      // Récupérer les données de la boutique
      const response = await storeService.getStore(id);
      console.log('Réponse de l\'API:', response);
      
      if (response.success) {
        const storeData = response.data;
        console.log('Données de la boutique reçues:', storeData);
        
        // Normaliser les horaires d'ouverture (avec vérification)
        const businessHours = storeData.businessHours || {};
        console.log('Horaires avant normalisation:', businessHours);
        const normalizedBusinessHours = normalizeBusinessHours(businessHours);
        console.log('Horaires après normalisation:', normalizedBusinessHours);
        
        // Mettre à jour les données de la boutique
        const updatedStoreData = {
          ...storeData,
          businessHours: normalizedBusinessHours
        };
        
        setStore(updatedStoreData);
        setFormData(updatedStoreData);
        notificationService.success('Boutique chargée avec succès');
      } else {
        notificationService.error(response.message || 'Erreur lors du chargement de la boutique');
        setNotFound(true);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Erreur lors de la récupération des données de la boutique:', error);
      notificationService.error('Erreur lors du chargement de la boutique');
      setLoading(false);
      setNotFound(true);
    }
  };

  // Chargement initial des données
  useEffect(() => {
    fetchStoreData();
  }, [id]);

  // Gestionnaire d'événements pour les champs du formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Gérer les champs imbriqués (comme businessHours.monday.openMorning)
    if (name.includes('.')) {
      const keys = name.split('.');
      
      if (keys.length === 3 && keys[0] === 'businessHours') {
        const [section, day, field] = keys;
        
        setFormData(prev => ({
          ...prev,
          [section]: {
            ...prev[section],
            [day]: {
              ...prev[section][day],
              [field]: value
            }
          }
        }));
      } else if (keys.length === 2) {
        const [section, field] = keys;
        
        setFormData(prev => ({
          ...prev,
          [section]: {
            ...prev[section],
            [field]: value
          }
        }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  // Gestionnaire pour le changement de logo
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoRemoved(false);
      
      // Créer une URL pour l'aperçu
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
      
      // Mettre à jour formData
      setFormData(prev => ({ ...prev, logo: file }));
    }
  };
  
  // Gestionnaire pour la suppression du logo
  const handleRemoveLogo = () => {
    setLogoPreview(null);
    setLogoRemoved(true);
    setFormData(prev => ({ ...prev, logo: null }));
  };
  
  // Gestionnaire pour l'ajout d'une spécialité
  const handleAddSpecialty = (newSpecialty) => {
    if (newSpecialty && !formData.specialties.includes(newSpecialty)) {
      setFormData(prev => ({
        ...prev,
        specialties: [...prev.specialties, newSpecialty]
      }));
    }
  };
  
  // Gestionnaire pour la suppression d'une spécialité
  const handleRemoveSpecialty = (specialtyToRemove) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter(specialty => specialty !== specialtyToRemove)
    }));
  };
  
  // Validation du formulaire
  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Le nom de la boutique est requis';
    }
    
    if (!formData.contactEmail.trim()) {
      errors.contactEmail = 'L\'email de contact est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      errors.contactEmail = 'Format d\'email invalide';
    }
    
    if (!formData.contactPhone.trim()) {
      errors.contactPhone = 'Le numéro de téléphone est requis';
    }
    
    if (!formData.address.street.trim()) {
      errors['address.street'] = 'L\'adresse est requise';
    }
    
    if (!formData.address.city.trim()) {
      errors['address.city'] = 'La ville est requise';
    }
    
    if (!formData.address.zipCode.trim()) {
      errors['address.zipCode'] = 'Le code postal est requis';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }
    
    setLoading(true);
    
    try {
      // Préparer les données pour la mise à jour
      const updateData = {
        ...formData,
        logoRemoved: logoRemoved
      };
      
      // Appel à l'API pour mettre à jour la boutique
      const response = await storeService.updateStore(id, updateData);
      
      if (response.success) {
        notificationService.success('Boutique mise à jour avec succès!');
        setSuccess('Boutique mise à jour avec succès!');
      } else {
        throw new Error(response.message || 'Erreur lors de la mise à jour de la boutique');
      }
      
      // Rafraîchir les données
      await fetchStoreData();
      
      setIsEditing(false);
      setLogoPreview(null);
      setLogoRemoved(false);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la boutique:', error);
      toast.error('Erreur lors de la mise à jour de la boutique');
    } finally {
      setLoading(false);
    }
  };
  
  // Basculer en mode édition
  const handleEditClick = () => {
    setIsEditing(true);
    setSuccess('');
  };

  // Annuler l'édition
  const handleCancelEdit = () => {
    setIsEditing(false);
    setFormData(store); // Réinitialiser aux valeurs actuelles
    setFormErrors({});
    setLogoPreview(null);
    setLogoRemoved(false);
  };
  
  // Formatter les horaires pour l'affichage
  const formatBusinessHours = (hours) => {
    if (!hours) return 'Fermé';
    
    let displayText = '';
    
    if (hours.openMorning && hours.closeMorning) {
      displayText += `${hours.openMorning} - ${hours.closeMorning}`;
    }
    
    if (hours.openAfternoon && hours.closeAfternoon) {
      if (displayText) displayText += ' et ';
      displayText += `${hours.openAfternoon} - ${hours.closeAfternoon}`;
    }
    
    return displayText || 'Fermé';
  };
  
  // Affichage pendant le chargement
  if (loading && !store) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  // Affichage si la boutique n'est pas trouvée
  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Page non trouvée</h2>
        <p className="text-gray-600 mb-6">La boutique que vous cherchez n'existe pas</p>
        <button 
          onClick={() => navigate(-1)} 
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Retour
        </button>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}
      
      {/* En-tête avec logo et nom */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
        <div className="flex items-center">
          {store?.logo && (
            <div className="mr-4 w-16 h-16 rounded-lg overflow-hidden">
              <StoreLogo storeId={store.id} className="w-full h-full object-contain" />
            </div>
          )}
          <h1 className="text-3xl font-bold text-gray-800">{store?.name}</h1>
        </div>
        
        {!isEditing && (
          <button
            onClick={handleEditClick}
            className="mt-4 md:mt-0 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded"
          >
            Modifier la boutique
          </button>
        )}
      </div>
      
      {/* Affichage détaillé ou formulaire d'édition */}
      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section du logo */}
          <div className="bg-white p-4 rounded-lg shadow max-w-xs mx-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Logo de la boutique</h2>
            
            <div className="flex flex-col items-center space-y-3">
              {/* Container du logo avec les icônes au survol - taille adaptative */}
              <div className="relative inline-block group">
                {/* Logo rond - taille par défaut de 64px */}
                <div className="rounded-full border-2 border-gray-200 overflow-hidden flex items-center justify-center bg-gray-100" style={{ width: '64px', height: '64px' }}>
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
                  ) : store?.logo && !logoRemoved ? (
                    <StoreLogo storeId={store.id} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full w-full text-gray-400 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs">Logo</span>
                    </div>
                  )}
                </div>
                
                {/* Overlay semi-transparent au survol */}
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  {/* Icône stylo au centre pour modifier */}
                  <label htmlFor="logo-input" className="cursor-pointer text-white hover:text-blue-300 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </label>
                  
                  {/* Input file caché mais associé au label */}
                  <input
                    id="logo-input"
                    type="file"
                    onChange={handleLogoChange}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
                
                {/* Croix en haut à droite pour supprimer */}
                {(store?.logo || logoPreview) && !logoRemoved && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="absolute top-0 right-0 bg-red-500 rounded-full p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-1/4 -translate-y-1/4 hover:bg-red-600"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              
              {/* Texte explicatif - réduit */}
              <p className="text-xs text-gray-500 text-center">
                Survolez pour modifier ou supprimer
              </p>
            </div>
          </div>

          {/* Section information générale */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Informations générales</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Nom de la boutique</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border ${formErrors.name ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500`}
                />
                {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
              </div>
              
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                ></textarea>
              </div>
            </div>
          </div>
          
          {/* Section coordonnées */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Coordonnées</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-1">Email de contact</label>
                <input
                  type="email"
                  id="contactEmail"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border ${formErrors.contactEmail ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500`}
                />
                {formErrors.contactEmail && <p className="text-red-500 text-xs mt-1">{formErrors.contactEmail}</p>}
              </div>
              
              <div>
                <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input
                  type="tel"
                  id="contactPhone"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border ${formErrors.contactPhone ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500`}
                />
                {formErrors.contactPhone && <p className="text-red-500 text-xs mt-1">{formErrors.contactPhone}</p>}
              </div>
              
              <div>
                <label htmlFor="address.street" className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input
                  type="text"
                  id="address.street"
                  name="address.street"
                  value={formData.address.street}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border ${formErrors['address.street'] ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500`}
                />
                {formErrors['address.street'] && <p className="text-red-500 text-xs mt-1">{formErrors['address.street']}</p>}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="address.city" className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                  <input
                    type="text"
                    id="address.city"
                    name="address.city"
                    value={formData.address.city}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border ${formErrors['address.city'] ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500`}
                  />
                  {formErrors['address.city'] && <p className="text-red-500 text-xs mt-1">{formErrors['address.city']}</p>}
                </div>
                
                <div>
                  <label htmlFor="address.zipCode" className="block text-sm font-medium text-gray-700 mb-1">Code postal</label>
                  <input
                    type="text"
                    id="address.zipCode"
                    name="address.zipCode"
                    value={formData.address.zipCode}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border ${formErrors['address.zipCode'] ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500`}
                  />
                  {formErrors['address.zipCode'] && <p className="text-red-500 text-xs mt-1">{formErrors['address.zipCode']}</p>}
                </div>
              </div>
              
              <div>
                <label htmlFor="address.country" className="block text-sm font-medium text-gray-700 mb-1">Pays</label>
                <input
                  type="text"
                  id="address.country"
                  name="address.country"
                  value={formData.address.country}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
          
          {/* Section des horaires d'ouverture */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Horaires d'ouverture</h2>
            
            <div className="space-y-4">
              {Object.entries(formData.businessHours).map(([day, hours]) => {
                // Définir les noms des jours en français
                const dayNames = {
                  monday: 'Lundi',
                  tuesday: 'Mardi',
                  wednesday: 'Mercredi',
                  thursday: 'Jeudi',
                  friday: 'Vendredi',
                  saturday: 'Samedi',
                  sunday: 'Dimanche'
                };
                const dayName = dayNames[day];
                
                return (
                  <div key={day} className="border border-gray-200 p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id={`isOpen-${day}`}
                          name={`businessHours.${day}.isOpen`}
                          checked={hours.isOpen || false}
                          onChange={(e) => {
                            const isChecked = e.target.checked;
                            setFormData(prev => ({
                              ...prev,
                              businessHours: {
                                ...prev.businessHours,
                                [day]: {
                                  ...prev.businessHours[day],
                                  isOpen: isChecked
                                }
                              }
                            }));
                          }}
                          className="w-4 h-4 text-blue-600 mr-2"
                        />
                        <label htmlFor={`isOpen-${day}`} className="font-medium text-gray-700">{dayName}</label>
                      </div>
                    </div>
                    
                    {hours.isOpen && (
                      <div className="pl-6">
                        <div className="mb-3">
                          <label className="block text-sm font-medium text-gray-600 mb-1">Matin</label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Ouverture</label>
                              <input
                                type="time"
                                name={`businessHours.${day}.openMorning`}
                                value={hours.openMorning || ''}
                                onChange={handleChange}
                                className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Fermeture</label>
                              <input
                                type="time"
                                name={`businessHours.${day}.closeMorning`}
                                value={hours.closeMorning || ''}
                                onChange={handleChange}
                                className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                              />
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Après-midi</label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Ouverture</label>
                              <input
                                type="time"
                                name={`businessHours.${day}.openAfternoon`}
                                value={hours.openAfternoon || ''}
                                onChange={handleChange}
                                className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Fermeture</label>
                              <input
                                type="time"
                                name={`businessHours.${day}.closeAfternoon`}
                                value={hours.closeAfternoon || ''}
                                onChange={handleChange}
                                className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <p className="text-sm text-gray-500">Cochez les jours où votre boutique est ouverte et définissez les horaires pour chaque créneau.</p>
            </div>
          </div>
          
          {/* Section des spécialités */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Spécialités</h2>
            
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {formData.specialties.map((specialty, index) => (
                  <div key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full flex items-center">
                    <span>{specialty}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSpecialty(specialty)}
                      className="ml-2 text-blue-500 hover:text-blue-700"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="flex">
                <input
                  type="text"
                  id="specialty-input"
                  placeholder="Ajouter une spécialité"
                  className="flex-grow px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const value = e.target.value.trim();
                      if (value && !formData.specialties.includes(value)) {
                        handleAddSpecialty(value);
                        e.target.value = '';
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-r-md"
                  onClick={() => {
                    const specialtyInput = document.getElementById('specialty-input');
                    const value = specialtyInput.value.trim();
                    if (value && !formData.specialties.includes(value)) {
                      handleAddSpecialty(value);
                      specialtyInput.value = '';
                    }
                  }}
                >
                  Ajouter
                </button>
              </div>
            </div>
          </div>
          
          {/* Boutons de validation */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              disabled={loading}
            >
              {loading ? 'Sauvegarde...' : 'Sauvegarder'}
            </button>
          </div>
        </form>
      ) : (
        /* Vue détaillée de la boutique */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Information boutique */}
          <div className="md:col-span-2 bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Information boutique</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Description</h3>
                <p className="mt-1">{store?.description || 'Aucune description'}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Email</h3>
                  <p className="mt-1">{store?.contactEmail}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Téléphone</h3>
                  <p className="mt-1">{store?.contactPhone}</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500">Adresse</h3>
                <p className="mt-1">
                  {store?.address?.street}<br />
                  {store?.address?.zipCode} {store?.address?.city}<br />
                  {store?.address?.country}
                </p>
              </div>
            </div>
          </div>
          
          {/* Spécialités et horaires */}
          <div className="space-y-6">
            
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Spécialités</h2>
              
              <div className="flex flex-wrap gap-2">
                {store?.specialties?.length > 0 ? (
                  store.specialties.map((specialty, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                      {specialty}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500">Aucune spécialité renseignée</p>
                )}
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Horaires d'ouverture</h2>
              
              <div className="space-y-3">
                {Object.entries(store?.businessHours || {}).map(([day, hours]) => {
                  // Définir les noms des jours en français
                  const dayNames = {
                    monday: 'Lundi',
                    tuesday: 'Mardi',
                    wednesday: 'Mercredi',
                    thursday: 'Jeudi',
                    friday: 'Vendredi',
                    saturday: 'Samedi',
                    sunday: 'Dimanche'
                  };
                  const dayName = dayNames[day];
                  
                  return (
                    <div key={day} className="flex justify-between">
                      <span className="font-medium">{dayName}</span>
                      <span>
                        {hours.isOpen ? formatBusinessHours(hours) : 'Fermé'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreDetailPage;
