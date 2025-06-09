/**
 * Page de détail d'un utilisateur pour l'administration
 * Permet aux administrateurs de voir et modifier tous les détails d'un utilisateur
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { adminService } from '../../services/api.service';
import notificationService from '../../services/notification.service';

/**
 * Composant de la page de détail d'un utilisateur pour l'administration
 * @returns {JSX.Element} - Composant page de détail d'un utilisateur
 */
const AdminUserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  // Les états d'erreur et de succès sont remplacés par des toasts
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [sendPasswordEmail, setSendPasswordEmail] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Charger les données de l'utilisateur au chargement de la page
  useEffect(() => {
    fetchUserData();
  }, [id]);

  /**
   * Récupérer les données de l'utilisateur
   */
  const fetchUserData = async () => {
    try {
      setLoading(true);
      // Pas besoin de setError(null) car nous utilisons notificationService
      
      const response = await adminService.getUserById(id);
      
      if (response.success && response.user) {
        // Les données de l'utilisateur sont dans response.user, pas dans response.data
        const userData = response.user;
        setUser(userData);
        setFormData({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          phone: userData.phone || '',
          company: userData.company || '',
          role: userData.role,
          isVerified: userData.isVerified
        });
      } else {
        throw new Error('Données utilisateur non disponibles');
      }
    } catch (err) {
      console.error('Erreur lors du chargement des données utilisateur:', err);
      notificationService.error('Impossible de charger les données de l\'utilisateur. ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Gérer les changements dans le formulaire
   * @param {Event} e - Événement de changement
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  /**
   * Soumettre le formulaire pour mettre à jour les données de l'utilisateur
   * @param {Event} e - Événement de soumission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      // Pas besoin de setError(null) car nous utilisons notificationService
      
      // Préparer les données à envoyer
      const userData = {
        ...formData
        // Le rôle est déjà inclus dans formData
      };
      
      // Appel API pour mettre à jour l'utilisateur
      const response = await adminService.updateUser(id, userData);
      
      if (response.success) {
        // Afficher le toast de succès directement ici
        notificationService.success(`Les informations de l'utilisateur ${userData.firstName} ${userData.lastName} ont été mises à jour avec succès.`);
        // Rediriger vers la liste des utilisateurs sans état
        navigate('/admin/users');
      } else {
        throw new Error(response.message || 'Erreur lors de la mise à jour');
      }
    } catch (err) {
      console.error('Erreur lors de la mise à jour des données utilisateur:', err);
      notificationService.error('Impossible de mettre à jour les données de l\'utilisateur: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Supprimer l'utilisateur
   */
  const deleteUser = async () => {
    try {
      setSubmitting(true);
      
      // Appel API pour supprimer l'utilisateur
      const response = await adminService.deleteUser(id);
      
      if (response.success) {
        // Afficher le toast de succès directement ici
        notificationService.success(`L'utilisateur ${user.firstName} ${user.lastName} a été supprimé avec succès.`);
        // Rediriger vers la liste des utilisateurs sans état
        navigate('/admin/users');
      } else {
        throw new Error(response.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', err);
      notificationService.error('Impossible de supprimer l\'utilisateur: ' + (err.response?.data?.message || err.message));
      setShowDeleteModal(false);
      setSubmitting(false);
    }
  };

  /**
   * Envoyer un nouvel email de vérification
   */
  const sendVerificationEmail = async () => {
    try {
      setSubmitting(true);
      
      // Appel API pour envoyer un email de vérification
      const response = await adminService.sendVerificationEmail(id);
      
      if (response.success) {
        notificationService.success('Un nouvel email de vérification a été envoyé à l\'utilisateur.');
      } else {
        throw new Error(response.message || 'Erreur lors de l\'envoi de l\'email');
      }
    } catch (err) {
      console.error('Erreur lors de l\'envoi de l\'email de vérification:', err);
      notificationService.error('Impossible d\'envoyer l\'email de vérification: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
      setShowVerifyModal(false);
    }
  };

  /**
   * Réinitialiser le mot de passe de l'utilisateur
   */
  const resetPassword = async () => {
    try {
      setSubmitting(true);
      
      if (!newPassword) {
        throw new Error('Veuillez entrer un nouveau mot de passe');
      }
      
      // Appel API pour réinitialiser le mot de passe
      const response = await adminService.resetUserPassword(id, newPassword, sendPasswordEmail);
      
      if (response.success) {
        notificationService.success('Le mot de passe de l\'utilisateur a été réinitialisé avec succès.');
      } else {
        throw new Error(response.message || 'Erreur lors de la réinitialisation du mot de passe');
      }
    } catch (err) {
      console.error('Erreur lors de la réinitialisation du mot de passe:', err);
      notificationService.error('Impossible de réinitialiser le mot de passe: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
      setShowResetPasswordModal(false);
      setNewPassword('');
    }
  };

  /**
   * Formater la date
   * @param {string} dateString - Date au format ISO
   * @returns {string} - Date formatée
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'Jamais';
    
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des données utilisateur...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-4">
        <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
          Impossible de charger les données de l'utilisateur. Veuillez réessayer ou retourner à la liste des utilisateurs.
        </div>
        <div className="mt-4 text-center">
          <button
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            onClick={() => navigate('/admin/users')}
          >
            Retour à la liste des utilisateurs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div className="flex items-center">
          <Link
            to="/admin/users"
            className="mr-4 text-gray-600 hover:text-gray-900"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900">
            {id === 'new' ? 'Nouvel utilisateur' : (user ? `${user.firstName} ${user.lastName}` : 'Détails de l\'utilisateur')}
          </h1>
        </div>
        {id !== 'new' && (
          <div className="flex space-x-3">
            <button
              onClick={() => setShowVerifyModal(true)}
              disabled={user?.isVerified}
              className="px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {user?.isVerified ? 'Déjà vérifié' : 'Envoyer vérification'}
            </button>
            <button
              onClick={() => setShowResetPasswordModal(true)}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md shadow-sm hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
            >
              Réinitialiser mot de passe
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Supprimer
            </button>
          </div>
        )}
      </div>

      {/* Les messages d'erreur et de succès sont maintenant gérés par react-notificationService */}

      {/* Sélection du rôle utilisateur avec menu déroulant */}
      <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Rôle utilisateur</h2>
        </div>
        <div className="p-6">
          <div className="max-w-md">
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
              Sélectionner un rôle
            </label>
            <div className="relative">
              <style>
                {`
                  select option:hover {
                    cursor: pointer;
                  }
                  [title] {
                    position: relative;
                    cursor: help;
                  }
                  [title]:hover::before {
                    content: attr(title);
                    position: absolute;
                    bottom: 100%;
                    left: 0;
                    background-color: #333;
                    color: white;
                    padding: 5px 10px;
                    border-radius: 4px;
                    font-size: 14px;
                    white-space: nowrap;
                    z-index: 10;
                    transition-delay: 0ms;
                  }
                `}
              </style>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="client" title="Peut commander des produits, demander des devis et gérer son profil.">Client</option>
                <option value="vendor" title="Peut créer et gérer des boutiques, ajouter des produits et traiter des commandes.">Vendeur</option>
                <option value="admin" title="Accès complet à toutes les fonctionnalités de la plateforme et gestion des utilisateurs.">Administrateur</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Informations utilisateur - affiché uniquement en mode édition */}
      {id !== 'new' && (
        <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Informations utilisateur</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-gray-500">Date d'inscription</p>
                <p className="mt-1 text-sm text-gray-900">{formatDate(user?.createdAt)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Dernière connexion</p>
                <p className="mt-1 text-sm text-gray-900">{formatDate(user?.lastLogin)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Statut de vérification</p>
                <p className="mt-1 text-sm text-gray-900">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user?.isVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {user?.isVerified ? 'Vérifié' : 'Non vérifié'}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Rôle</p>
                <p className="mt-1 text-sm text-gray-900">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user?.role === 'admin' ? 'bg-purple-100 text-purple-800' : user?.role === 'vendor' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>
                    {user?.role === 'admin' ? 'Administrateur' : user?.role === 'vendor' ? 'Vendeur' : 'Client'}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Formulaire de modification */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Modifier les informations</h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                  Prénom
                </label>
                <input
                  type="text"
                  name="firstName"
                  id="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                  Nom
                </label>
                <input
                  type="text"
                  name="lastName"
                  id="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Téléphone
                </label>
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                  Entreprise
                </label>
                <input
                  type="text"
                  name="company"
                  id="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              {/* Le champ de sélection du rôle a été déplacé dans une section dédiée au-dessus */}
              <div className="flex items-center">
                <input
                  id="isVerified"
                  name="isVerified"
                  type="checkbox"
                  checked={formData.isVerified}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="isVerified" className="ml-2 block text-sm text-gray-900">
                  Utilisateur vérifié
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
              >
                {submitting ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Modal de suppression */}
      {showDeleteModal && (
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
                  Êtes-vous sûr de vouloir supprimer l'utilisateur {user?.firstName} {user?.lastName} ? Cette action est irréversible.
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
                  onClick={deleteUser}
                  disabled={submitting}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  {submitting ? 'Suppression...' : 'Supprimer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'envoi d'email de vérification */}
      {showVerifyModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 mt-4">Envoyer un email de vérification</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500">
                  Voulez-vous envoyer un nouvel email de vérification à {user?.email} ?
                </p>
              </div>
              <div className="flex justify-center mt-4 space-x-4">
                <button
                  onClick={() => setShowVerifyModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={sendVerificationEmail}
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {submitting ? 'Envoi...' : 'Envoyer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de réinitialisation de mot de passe */}
      {showResetPasswordModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Réinitialiser le mot de passe</h3>
              <div className="mt-4">
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                  Nouveau mot de passe pour {user?.firstName} {user?.lastName}
                </label>
                <input
                  type="text"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  placeholder="Laisser vide pour générer automatiquement"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Entrez un nouveau mot de passe ou laissez vide pour en générer un automatiquement.
                </p>
                <div className="mt-4 flex items-center">
                  <input
                    id="sendPasswordEmail"
                    name="sendPasswordEmail"
                    type="checkbox"
                    checked={sendPasswordEmail}
                    onChange={(e) => setSendPasswordEmail(e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="sendPasswordEmail" className="ml-2 block text-sm text-gray-900">
                    Envoyer le nouveau mot de passe par email à l'utilisateur
                  </label>
                </div>
              </div>
              <div className="flex justify-end mt-6 space-x-4">
                <button
                  onClick={() => setShowResetPasswordModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={resetPassword}
                  disabled={submitting}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50"
                >
                  {submitting ? 'Réinitialisation...' : 'Réinitialiser'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserDetailPage;
