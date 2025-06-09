/**
 * Page d'administration des paramètres
 * Permet aux administrateurs de configurer les paramètres de l'application
 */

import React, { useState, useEffect } from 'react';
import { settingsService } from '../../services/api.service';

/**
 * Composant de la page d'administration des paramètres
 * @returns {JSX.Element} - Composant page d'administration des paramètres
 */
const AdminSettingsPage = () => {
  // États pour les différentes sections de paramètres
  const [generalSettings, setGeneralSettings] = useState({
    siteName: 'DIYFeed',
    siteDescription: 'Plateforme de commande d\'impressions 3D personnalisées',
    contactEmail: 'contact@diyfeed.fr',
    supportPhone: '+33123456789',
    maintenanceMode: false
  });
  
  const [emailSettings, setEmailSettings] = useState({
    smtpHost: 'smtp.example.com',
    smtpPort: '587',
    smtpUser: 'notifications@diyfeed.fr',
    smtpPassword: '',
    senderName: 'DIYFeed',
    senderEmail: 'notifications@diyfeed.fr',
    enableEmailNotifications: true
  });
  
  const [pricingSettings, setPricingSettings] = useState({
    vatRate: 20,
    defaultCurrency: 'EUR',
    minOrderAmount: 10,
    shippingFlatRate: 5,
    freeShippingThreshold: 100,
    enableDiscountCodes: true
  });
  
  // États pour la gestion des formulaires
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Charger les paramètres au chargement de la page
  useEffect(() => {
    fetchSettings();
  }, []);

  /**
   * Récupérer les paramètres
   */
  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Dans un environnement réel, ces données proviendraient de l'API
      // Pour l'instant, nous utilisons des données fictives
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Les données sont déjà initialisées dans les états par défaut
      
    } catch (err) {
      console.error('Erreur lors du chargement des paramètres:', err);
      setError('Impossible de charger les paramètres. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Gérer les changements dans les paramètres généraux
   * @param {Event} e - Événement de changement
   */
  const handleGeneralChange = (e) => {
    const { name, value, type, checked } = e.target;
    setGeneralSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  /**
   * Gérer les changements dans les paramètres d'email
   * @param {Event} e - Événement de changement
   */
  const handleEmailChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEmailSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  /**
   * Gérer les changements dans les paramètres de tarification
   * @param {Event} e - Événement de changement
   */
  const handlePricingChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPricingSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
              type === 'number' ? parseFloat(value) : value
    }));
  };

  /**
   * Enregistrer les paramètres
   * @param {Event} e - Événement de soumission du formulaire
   */
  const saveSettings = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError(null);
      
      // Simuler un appel API (à remplacer par un vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setSuccess('Les paramètres ont été enregistrés avec succès.');
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de l\'enregistrement des paramètres:', err);
      setError('Impossible d\'enregistrer les paramètres. Veuillez réessayer.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Paramètres de l'application</h1>
        <p className="mt-1 text-gray-600">
          Configurez les paramètres généraux, les emails et la tarification.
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

      {/* Onglets */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('general')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'general'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Général
          </button>
          <button
            onClick={() => setActiveTab('email')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'email'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Email
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'pricing'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Tarification
          </button>
        </nav>
      </div>

      {/* Formulaire de paramètres */}
      <form onSubmit={saveSettings}>
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Paramètres généraux */}
          {activeTab === 'general' && (
            <div className="p-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="col-span-2">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Paramètres généraux</h2>
                </div>
                
                <div>
                  <label htmlFor="siteName" className="block text-sm font-medium text-gray-700 mb-1">
                    Nom du site
                  </label>
                  <input
                    type="text"
                    id="siteName"
                    name="siteName"
                    value={generalSettings.siteName}
                    onChange={handleGeneralChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-1">
                    Email de contact
                  </label>
                  <input
                    type="email"
                    id="contactEmail"
                    name="contactEmail"
                    value={generalSettings.contactEmail}
                    onChange={handleGeneralChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div className="col-span-2">
                  <label htmlFor="siteDescription" className="block text-sm font-medium text-gray-700 mb-1">
                    Description du site
                  </label>
                  <textarea
                    id="siteDescription"
                    name="siteDescription"
                    value={generalSettings.siteDescription}
                    onChange={handleGeneralChange}
                    rows="3"
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  ></textarea>
                </div>
                
                <div>
                  <label htmlFor="supportPhone" className="block text-sm font-medium text-gray-700 mb-1">
                    Téléphone de support
                  </label>
                  <input
                    type="text"
                    id="supportPhone"
                    name="supportPhone"
                    value={generalSettings.supportPhone}
                    onChange={handleGeneralChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="maintenanceMode"
                    name="maintenanceMode"
                    checked={generalSettings.maintenanceMode}
                    onChange={handleGeneralChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="maintenanceMode" className="ml-2 block text-sm text-gray-700">
                    Mode maintenance (le site sera inaccessible aux utilisateurs)
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Paramètres d'email */}
          {activeTab === 'email' && (
            <div className="p-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="col-span-2">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Paramètres d'email</h2>
                </div>
                
                <div>
                  <label htmlFor="smtpHost" className="block text-sm font-medium text-gray-700 mb-1">
                    Serveur SMTP
                  </label>
                  <input
                    type="text"
                    id="smtpHost"
                    name="smtpHost"
                    value={emailSettings.smtpHost}
                    onChange={handleEmailChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="smtpPort" className="block text-sm font-medium text-gray-700 mb-1">
                    Port SMTP
                  </label>
                  <input
                    type="text"
                    id="smtpPort"
                    name="smtpPort"
                    value={emailSettings.smtpPort}
                    onChange={handleEmailChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="smtpUser" className="block text-sm font-medium text-gray-700 mb-1">
                    Utilisateur SMTP
                  </label>
                  <input
                    type="text"
                    id="smtpUser"
                    name="smtpUser"
                    value={emailSettings.smtpUser}
                    onChange={handleEmailChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="smtpPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de passe SMTP
                  </label>
                  <input
                    type="password"
                    id="smtpPassword"
                    name="smtpPassword"
                    value={emailSettings.smtpPassword}
                    onChange={handleEmailChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    placeholder="••••••••"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Laissez vide pour conserver le mot de passe actuel.
                  </p>
                </div>
                
                <div>
                  <label htmlFor="senderName" className="block text-sm font-medium text-gray-700 mb-1">
                    Nom de l'expéditeur
                  </label>
                  <input
                    type="text"
                    id="senderName"
                    name="senderName"
                    value={emailSettings.senderName}
                    onChange={handleEmailChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="senderEmail" className="block text-sm font-medium text-gray-700 mb-1">
                    Email de l'expéditeur
                  </label>
                  <input
                    type="email"
                    id="senderEmail"
                    name="senderEmail"
                    value={emailSettings.senderEmail}
                    onChange={handleEmailChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div className="col-span-2 flex items-center">
                  <input
                    type="checkbox"
                    id="enableEmailNotifications"
                    name="enableEmailNotifications"
                    checked={emailSettings.enableEmailNotifications}
                    onChange={handleEmailChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="enableEmailNotifications" className="ml-2 block text-sm text-gray-700">
                    Activer les notifications par email
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Paramètres de tarification */}
          {activeTab === 'pricing' && (
            <div className="p-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="col-span-2">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Paramètres de tarification</h2>
                </div>
                
                <div>
                  <label htmlFor="vatRate" className="block text-sm font-medium text-gray-700 mb-1">
                    Taux de TVA (%)
                  </label>
                  <input
                    type="number"
                    id="vatRate"
                    name="vatRate"
                    value={pricingSettings.vatRate}
                    onChange={handlePricingChange}
                    min="0"
                    max="100"
                    step="0.1"
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="defaultCurrency" className="block text-sm font-medium text-gray-700 mb-1">
                    Devise par défaut
                  </label>
                  <select
                    id="defaultCurrency"
                    name="defaultCurrency"
                    value={pricingSettings.defaultCurrency}
                    onChange={handlePricingChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  >
                    <option value="EUR">Euro (€)</option>
                    <option value="USD">Dollar américain ($)</option>
                    <option value="GBP">Livre sterling (£)</option>
                    <option value="CHF">Franc suisse (CHF)</option>
                  </select>
                </div>
                
                <div>
                  <label htmlFor="minOrderAmount" className="block text-sm font-medium text-gray-700 mb-1">
                    Montant minimum de commande
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">€</span>
                    </div>
                    <input
                      type="number"
                      id="minOrderAmount"
                      name="minOrderAmount"
                      value={pricingSettings.minOrderAmount}
                      onChange={handlePricingChange}
                      min="0"
                      step="0.01"
                      className="block w-full pl-7 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="shippingFlatRate" className="block text-sm font-medium text-gray-700 mb-1">
                    Frais de livraison forfaitaires
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">€</span>
                    </div>
                    <input
                      type="number"
                      id="shippingFlatRate"
                      name="shippingFlatRate"
                      value={pricingSettings.shippingFlatRate}
                      onChange={handlePricingChange}
                      min="0"
                      step="0.01"
                      className="block w-full pl-7 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="freeShippingThreshold" className="block text-sm font-medium text-gray-700 mb-1">
                    Seuil pour la livraison gratuite
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">€</span>
                    </div>
                    <input
                      type="number"
                      id="freeShippingThreshold"
                      name="freeShippingThreshold"
                      value={pricingSettings.freeShippingThreshold}
                      onChange={handlePricingChange}
                      min="0"
                      step="0.01"
                      className="block w-full pl-7 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                      required
                    />
                  </div>
                </div>
                
                <div className="col-span-2 flex items-center">
                  <input
                    type="checkbox"
                    id="enableDiscountCodes"
                    name="enableDiscountCodes"
                    checked={pricingSettings.enableDiscountCodes}
                    onChange={handlePricingChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="enableDiscountCodes" className="ml-2 block text-sm text-gray-700">
                    Activer les codes de réduction
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Boutons d'action */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
            <button
              type="button"
              onClick={fetchSettings}
              className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-3"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdminSettingsPage;
