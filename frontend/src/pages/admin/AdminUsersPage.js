/**
 * Page d'administration des utilisateurs
 * Permet aux administrateurs de gérer les utilisateurs de la plateforme
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/api.service';
import notificationService from '../../services/notification.service';

/**
 * Composant de la page d'administration des utilisateurs
 * @returns {JSX.Element} - Composant page d'administration des utilisateurs
 */
const AdminUsersPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const successMessageDisplayed = useRef(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  // Les états d'erreur et de succès sont remplacés par des notifications
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [newRole, setNewRole] = useState('');
  const [processing, setProcessing] = useState(false);

  // Afficher le message de succès depuis la navigation
  useEffect(() => {
    // Fonction pour afficher la notification et nettoyer l'état
    const showSuccessNotification = () => {
      if (location.state?.success && !successMessageDisplayed.current) {
        // Marquer le message comme affiché pour éviter les doublons
        successMessageDisplayed.current = true;
        notificationService.success(location.state.success);
        
        // Nettoyer l'état pour éviter les notifications en double
        // Utiliser setTimeout pour s'assurer que la navigation se produit après le rendu actuel
        setTimeout(() => {
          navigate(location.pathname, { replace: true, state: {} });
        }, 100);
      }
    };
    
    // Afficher la notification si nécessaire
    showSuccessNotification();
    
    // Nettoyer la référence lors du démontage du composant
    return () => {
      successMessageDisplayed.current = false;
    };
  }, [location, navigate]);

  // Charger les utilisateurs au chargement de la page
  useEffect(() => {
    fetchUsers();
    
    // Nettoyage du timeout lors du démontage du composant
    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchTimeout]); // Ajouter searchTimeout comme dépendance

  /**
   * Récupérer la liste des utilisateurs depuis l'API
   * @param {Object} params - Paramètres de requête (search, role, isVerified)
   */
  const fetchUsers = async (params = {}) => {
    try {
      setLoading(true);
      // Pas besoin de réinitialiser les erreurs avec notification
      
      // Préparer les paramètres de recherche
      const searchParams = { ...params };
      if (searchTerm) {
        searchParams.search = searchTerm;
      }
      
      // Appel API pour récupérer les utilisateurs
      const response = await adminService.getAllUsers(searchParams);
      
      if (response.success) {
        // S'assurer que response.users est un tableau
        setUsers(Array.isArray(response.users) ? response.users : []);
        console.log('Utilisateurs récupérés:', response.users);
      } else {
        throw new Error(response.message || 'Erreur lors du chargement des utilisateurs');
      }
    } catch (err) {
      console.error('Erreur lors du chargement des utilisateurs:', err);
      notificationService.error('Impossible de charger les utilisateurs: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Utiliser directement les utilisateurs récupérés de l'API
  // La recherche est gérée côté serveur
  const filteredUsers = users;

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

  /**
   * Ouvrir la modal de suppression
   * @param {Object} user - Utilisateur à supprimer
   */
  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  /**
   * Ouvrir la modal de changement de rôle
   * @param {Object} user - Utilisateur dont le rôle doit être modifié
   */
  const openRoleModal = (user) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setShowRoleModal(true);
  };

  /**
   * Supprimer un utilisateur
   */
  const deleteUser = async () => {
    if (!selectedUser) return;
    
    try {
      setProcessing(true);
      
      // Appel API pour supprimer l'utilisateur
      const response = await adminService.deleteUser(selectedUser._id);
      
      if (response.success) {
        // Mettre à jour la liste des utilisateurs localement
        setUsers(prevUsers => prevUsers.filter(user => user._id !== selectedUser._id));
        
        notificationService.success(`L'utilisateur ${selectedUser.firstName} ${selectedUser.lastName} a été supprimé avec succès.`);
      } else {
        throw new Error(response.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', err);
      notificationService.error('Impossible de supprimer l\'utilisateur: ' + (err.response?.data?.message || err.message));
    } finally {
      setProcessing(false);
      setShowDeleteModal(false);
      setSelectedUser(null);
    }
  };

  /**
   * Changer le rôle d'un utilisateur
   */
  const changeUserRole = async () => {
    if (!selectedUser || !newRole) return;
    
    try {
      setProcessing(true);
      
      // Préparer les données pour la mise à jour
      const userData = {
        role: newRole
      };
      
      // Appel API pour mettre à jour le rôle de l'utilisateur
      const response = await adminService.updateUser(selectedUser._id, userData);
      
      if (response.success) {
        // Mettre à jour la liste des utilisateurs localement
        setUsers(prevUsers => prevUsers.map(user => {
          if (user._id === selectedUser._id) {
            return { ...user, role: newRole };
          }
          return user;
        }));
        
        notificationService.success(`Le rôle de ${selectedUser.firstName} ${selectedUser.lastName} a été modifié avec succès.`);
      } else {
        throw new Error(response.message || 'Erreur lors du changement de rôle');
      }
    } catch (err) {
      console.error('Erreur lors du changement de rôle:', err);
      notificationService.error('Impossible de modifier le rôle de l\'utilisateur: ' + (err.response?.data?.message || err.message));
    } finally {
      setProcessing(false);
      setShowRoleModal(false);
      setSelectedUser(null);
    }
  };

  /**
   * Traduire le rôle
   * @param {string} role - Rôle en anglais
   * @returns {string} - Rôle traduit en français
   */
  const translateRole = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrateur';
      case 'client':
        return 'Client';
      case 'vendor':
        return 'Vendeur';
      default:
        return role;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des utilisateurs...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Gestion des utilisateurs</h1>
        <Link
          to="/admin/users/new"
          className="px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Ajouter un utilisateur
        </Link>
      </div>

      {/* Les messages d'erreur et de succès sont maintenant gérés par react-notificationService.info */}

      {/* Barre de recherche */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              const value = e.target.value;
              setSearchTerm(value);
              
              // Implémenter un debounce pour éviter trop d'appels API
              if (searchTimeout) clearTimeout(searchTimeout);
              
              const timeout = setTimeout(() => {
                fetchUsers({ search: value });
              }, 500); // Attendre 500ms après la dernière frappe
              
              setSearchTimeout(timeout);
            }}
            placeholder="Rechercher un utilisateur..."
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 pl-10"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
        </div>
      </div>

      {/* Liste des utilisateurs */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Utilisateur
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rôle
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date d'inscription
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dernière connexion
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-primary-100 rounded-full">
                          <span className="text-primary-600 font-medium">
                            {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.company || 'Aucune entreprise'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{user.email}</div>
                      <div className="text-sm text-gray-500">{user.phone || 'Aucun téléphone'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                        {translateRole(user.role)}
                      </span>
                      <div className="text-xs text-gray-500 mt-1">
                        {user.isVerified ? 'Vérifié' : 'Non vérifié'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(user.lastLogin)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/admin/users/${user._id}`}
                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                      >
                        Détails
                      </Link>
                      <button
                        onClick={() => openRoleModal(user)}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Modifier rôle
                      </button>
                      <button
                        onClick={() => openDeleteModal(user)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                    {searchTerm ? 'Aucun utilisateur ne correspond à votre recherche.' : 'Aucun utilisateur trouvé.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de suppression */}
      {showDeleteModal && selectedUser && (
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
                  Êtes-vous sûr de vouloir supprimer l'utilisateur {selectedUser.firstName} {selectedUser.lastName} ? Cette action est irréversible.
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

      {/* Modal de changement de rôle */}
      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Modifier le rôle</h3>
              <div className="mt-4">
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                  Rôle de {selectedUser.firstName} {selectedUser.lastName}
                </label>
                <select
                  id="role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                >
                  <option value="client">Client</option>
                  <option value="vendor">Vendeur</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
              <div className="flex justify-end mt-6 space-x-4">
                <button
                  onClick={() => setShowRoleModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={changeUserRole}
                  disabled={processing || !selectedUser || newRole === selectedUser?.role}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                >
                  {processing ? 'Modification...' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
