/**
 * Page de gestion des commandes du vendeur
 * Permet aux vendeurs de gérer les commandes reçues pour leurs produits
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Composant de la page de gestion des commandes du vendeur
 * @returns {JSX.Element} - Composant page de gestion des commandes
 */
const VendorOrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [filters, setFilters] = useState({
    store: '',
    status: '',
    search: '',
    dateRange: ''
  });

  // Charger les commandes et les boutiques du vendeur au chargement de la page
  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Récupérer les commandes et les boutiques du vendeur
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
      
      // Données fictives pour les commandes
      const mockOrders = [
        {
          _id: 'o1',
          orderNumber: 'CMD-2025-001',
          customer: {
            _id: 'u1',
            name: 'Jean Dupont',
            email: 'jean.dupont@example.com'
          },
          store: {
            _id: 's1',
            name: 'Impression 3D Pro'
          },
          products: [
            {
              _id: 'p1',
              name: 'Impression FDM Standard',
              quantity: 2,
              unitPrice: 25,
              totalPrice: 50
            }
          ],
          totalAmount: 50,
          status: 'pending',
          paymentStatus: 'paid',
          createdAt: '2025-05-15T10:30:00Z',
          notes: ''
        },
        {
          _id: 'o2',
          orderNumber: 'CMD-2025-002',
          customer: {
            _id: 'u2',
            name: 'Marie Martin',
            email: 'marie.martin@example.com'
          },
          store: {
            _id: 's1',
            name: 'Impression 3D Pro'
          },
          products: [
            {
              _id: 'p2',
              name: 'Impression SLA Haute Précision',
              quantity: 1,
              unitPrice: 45,
              totalPrice: 45
            }
          ],
          totalAmount: 45,
          status: 'processing',
          paymentStatus: 'paid',
          createdAt: '2025-05-20T14:15:00Z',
          notes: 'Modèle complexe, prévoir délai supplémentaire'
        },
        {
          _id: 'o3',
          orderNumber: 'CMD-2025-003',
          customer: {
            _id: 'u3',
            name: 'Pierre Durand',
            email: 'pierre.durand@example.com'
          },
          store: {
            _id: 's2',
            name: 'Modèles Architecturaux 3D'
          },
          products: [
            {
              _id: 'p3',
              name: 'Maquette Architecturale',
              quantity: 1,
              unitPrice: 120,
              totalPrice: 120
            }
          ],
          totalAmount: 120,
          status: 'completed',
          paymentStatus: 'paid',
          createdAt: '2025-05-25T09:45:00Z',
          notes: 'Livraison en main propre'
        }
      ];
      
      setStores(mockStores);
      setOrders(mockOrders);
      setLoading(false);
    } catch (err) {
      setError('Erreur lors du chargement des commandes');
      setLoading(false);
      console.error(err);
    }
  };

  /**
   * Mettre à jour le statut d'une commande
   */
  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    
    try {
      // Simuler la mise à jour du statut
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour la commande dans la liste (simulation)
      const updatedOrders = orders.map(order => {
        if (order._id === selectedOrder._id) {
          return {
            ...order,
            status: newStatus
          };
        }
        return order;
      });
      
      setOrders(updatedOrders);
      setShowStatusModal(false);
      setSelectedOrder(null);
      setNewStatus('');
      setSuccess('Statut de la commande mis à jour avec succès');
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Erreur lors de la mise à jour du statut');
      console.error(err);
    }
  };

  /**
   * Filtrer les commandes en fonction des critères
   * @returns {Array} - Commandes filtrées
   */
  const filteredOrders = () => {
    return orders.filter(order => {
      // Filtre par boutique
      if (filters.store && order.store._id !== filters.store) {
        return false;
      }
      
      // Filtre par statut
      if (filters.status && order.status !== filters.status) {
        return false;
      }
      
      // Filtre par recherche (numéro de commande ou nom du client)
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return (
          order.orderNumber.toLowerCase().includes(searchLower) ||
          order.customer.name.toLowerCase().includes(searchLower) ||
          order.customer.email.toLowerCase().includes(searchLower)
        );
      }
      
      // Filtre par plage de dates
      if (filters.dateRange) {
        const now = new Date();
        const orderDate = new Date(order.createdAt);
        
        switch (filters.dateRange) {
          case 'today':
            return (
              orderDate.getDate() === now.getDate() &&
              orderDate.getMonth() === now.getMonth() &&
              orderDate.getFullYear() === now.getFullYear()
            );
          case 'week':
            const oneWeekAgo = new Date(now);
            oneWeekAgo.setDate(now.getDate() - 7);
            return orderDate >= oneWeekAgo;
          case 'month':
            const oneMonthAgo = new Date(now);
            oneMonthAgo.setMonth(now.getMonth() - 1);
            return orderDate >= oneMonthAgo;
          default:
            return true;
        }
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
      search: '',
      dateRange: ''
    });
  };

  /**
   * Obtenir la classe CSS pour le badge de statut
   * @param {string} status - Statut de la commande
   * @returns {string} - Classe CSS
   */
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * Obtenir le libellé du statut
   * @param {string} status - Statut de la commande
   * @returns {string} - Libellé
   */
  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'processing':
        return 'En cours';
      case 'completed':
        return 'Terminée';
      case 'cancelled':
        return 'Annulée';
      default:
        return 'Inconnu';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Commandes reçues</h1>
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
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
              <option value="pending">En attente</option>
              <option value="processing">En cours</option>
              <option value="completed">Terminée</option>
              <option value="cancelled">Annulée</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="dateRange">
              Période
            </label>
            <select
              id="dateRange"
              name="dateRange"
              value={filters.dateRange}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">Toutes les dates</option>
              <option value="today">Aujourd'hui</option>
              <option value="week">7 derniers jours</option>
              <option value="month">30 derniers jours</option>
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
              placeholder="N° commande, client..."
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

      {/* Liste des commandes */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredOrders().length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Aucune commande trouvée</h2>
          <p className="text-gray-600 mb-4">
            {filters.store || filters.status || filters.search || filters.dateRange
              ? 'Aucune commande ne correspond à vos critères de recherche'
              : 'Vous n\'avez pas encore reçu de commandes'}
          </p>
          {(filters.store || filters.status || filters.search || filters.dateRange) && (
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
                  Commande
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Boutique
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders().map(order => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{order.orderNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{order.customer.name}</div>
                    <div className="text-sm text-gray-500">{order.customer.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{order.store.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{order.totalAmount} €</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      to={`/dashboard/orders/${order._id}`}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Détails
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setNewStatus(order.status);
                        setShowStatusModal(true);
                      }}
                      className="text-green-600 hover:text-green-900"
                    >
                      Statut
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de mise à jour du statut */}
      {showStatusModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Mettre à jour le statut</h2>
              <p className="text-gray-600 mb-4">
                Commande: <span className="font-semibold">{selectedOrder.orderNumber}</span>
              </p>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="newStatus">
                  Nouveau statut
                </label>
                <select
                  id="newStatus"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option value="pending">En attente</option>
                  <option value="processing">En cours</option>
                  <option value="completed">Terminée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setShowStatusModal(false);
                    setSelectedOrder(null);
                    setNewStatus('');
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors mr-2"
                >
                  Annuler
                </button>
                <button
                  onClick={handleUpdateStatus}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Mettre à jour
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorOrdersPage;
