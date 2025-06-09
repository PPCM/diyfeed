/**
 * Page d'administration des commandes
 * Permet aux administrateurs de gérer les commandes des clients
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../../services/api.service';

/**
 * Composant de la page d'administration des commandes
 * @returns {JSX.Element} - Composant page d'administration des commandes
 */
const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [processing, setProcessing] = useState(false);

  // Charger les commandes au chargement de la page
  useEffect(() => {
    fetchOrders();
  }, []);

  /**
   * Récupérer la liste des commandes
   */
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Dans un environnement réel, ces données proviendraient de l'API
      // Pour l'instant, nous utilisons des données fictives
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Données fictives pour les commandes
      const mockOrders = [
        {
          _id: 'o1',
          orderNumber: 'ORD2505001',
          user: {
            _id: 'u1',
            firstName: 'Jean',
            lastName: 'Dupont',
            email: 'jean.dupont@example.com'
          },
          items: [
            {
              product: {
                _id: 'p1',
                name: 'Impression 3D FDM Standard'
              },
              material: 'PLA',
              finish: 'Brut',
              file: 'support-piece.stl',
              quantity: 2,
              price: 125.50
            }
          ],
          totalAmount: 125.50,
          status: 'pending',
          paymentStatus: 'paid',
          shippingAddress: {
            street: '123 Rue de Paris',
            city: 'Paris',
            postalCode: '75001',
            country: 'France'
          },
          shippingMethod: 'standard',
          trackingNumber: null,
          createdAt: '2025-05-25T10:30:00Z',
          estimatedDelivery: '2025-05-30T00:00:00Z'
        },
        {
          _id: 'o2',
          orderNumber: 'ORD2505002',
          user: {
            _id: 'u2',
            firstName: 'Marie',
            lastName: 'Martin',
            email: 'marie.martin@example.com'
          },
          items: [
            {
              product: {
                _id: 'p2',
                name: 'Impression 3D SLA Haute Précision'
              },
              material: 'Résine standard',
              finish: 'Poli',
              file: 'prototype-v2.stl',
              quantity: 1,
              price: 78.20
            }
          ],
          totalAmount: 78.20,
          status: 'processing',
          paymentStatus: 'paid',
          shippingAddress: {
            street: '456 Avenue des Champs-Élysées',
            city: 'Paris',
            postalCode: '75008',
            country: 'France'
          },
          shippingMethod: 'express',
          trackingNumber: null,
          createdAt: '2025-05-23T14:15:00Z',
          estimatedDelivery: '2025-05-28T00:00:00Z'
        },
        {
          _id: 'o3',
          orderNumber: 'ORD2504003',
          user: {
            _id: 'u3',
            firstName: 'Pierre',
            lastName: 'Bernard',
            email: 'pierre.bernard@example.com'
          },
          items: [
            {
              product: {
                _id: 'p1',
                name: 'Impression 3D FDM Standard'
              },
              material: 'ABS',
              finish: 'Poncé',
              file: 'boitier-final.stl',
              quantity: 5,
              price: 210.75
            }
          ],
          totalAmount: 210.75,
          status: 'shipped',
          paymentStatus: 'paid',
          shippingAddress: {
            street: '789 Boulevard Saint-Michel',
            city: 'Paris',
            postalCode: '75005',
            country: 'France'
          },
          shippingMethod: 'standard',
          trackingNumber: 'FR12345678',
          createdAt: '2025-04-18T09:45:00Z',
          estimatedDelivery: '2025-04-25T00:00:00Z'
        },
        {
          _id: 'o4',
          orderNumber: 'ORD2505004',
          user: {
            _id: 'u4',
            firstName: 'Sophie',
            lastName: 'Petit',
            email: 'sophie.petit@example.com'
          },
          items: [
            {
              product: {
                _id: 'p3',
                name: 'Finition Professionnelle'
              },
              material: null,
              finish: 'Peinture acrylique',
              file: 'figurine.stl',
              quantity: 1,
              price: 45.00
            }
          ],
          totalAmount: 45.00,
          status: 'pending',
          paymentStatus: 'pending',
          shippingAddress: {
            street: '101 Rue de Rivoli',
            city: 'Paris',
            postalCode: '75001',
            country: 'France'
          },
          shippingMethod: 'standard',
          trackingNumber: null,
          createdAt: '2025-05-26T16:20:00Z',
          estimatedDelivery: '2025-06-01T00:00:00Z'
        },
        {
          _id: 'o5',
          orderNumber: 'ORD2505005',
          user: {
            _id: 'u5',
            firstName: 'Thomas',
            lastName: 'Durand',
            email: 'thomas.durand@example.com'
          },
          items: [
            {
              product: {
                _id: 'p2',
                name: 'Impression 3D SLA Haute Précision'
              },
              material: 'Résine transparente',
              finish: 'Brut',
              file: 'lentille-optique.stl',
              quantity: 3,
              price: 147.60
            }
          ],
          totalAmount: 147.60,
          status: 'delivered',
          paymentStatus: 'paid',
          shippingAddress: {
            street: '202 Rue du Faubourg Saint-Honoré',
            city: 'Paris',
            postalCode: '75008',
            country: 'France'
          },
          shippingMethod: 'express',
          trackingNumber: 'FR87654321',
          createdAt: '2025-05-24T11:10:00Z',
          estimatedDelivery: '2025-05-27T00:00:00Z'
        }
      ];
      
      setOrders(mockOrders);
    } catch (err) {
      console.error('Erreur lors du chargement des commandes:', err);
      setError('Impossible de charger les commandes. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filtrer les commandes en fonction du terme de recherche et du statut
   * @returns {Array} - Liste des commandes filtrées
   */
  const filteredOrders = orders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (
      order.orderNumber.toLowerCase().includes(searchLower) ||
      `${order.user.firstName} ${order.user.lastName}`.toLowerCase().includes(searchLower) ||
      order.user.email.toLowerCase().includes(searchLower) ||
      (order.trackingNumber && order.trackingNumber.toLowerCase().includes(searchLower))
    );
    
    const matchesStatus = statusFilter ? order.status === statusFilter : true;
    
    return matchesSearch && matchesStatus;
  });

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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  /**
   * Obtenir la classe de badge en fonction du statut
   * @param {string} status - Statut de la commande
   * @returns {string} - Classe CSS pour le badge
   */
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * Obtenir la classe de badge en fonction du statut de paiement
   * @param {string} status - Statut de paiement
   * @returns {string} - Classe CSS pour le badge
   */
  const getPaymentStatusBadgeClass = (status) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'refunded':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * Traduire le statut
   * @param {string} status - Statut de la commande en anglais
   * @returns {string} - Statut traduit en français
   */
  const translateStatus = (status) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'processing':
        return 'En traitement';
      case 'shipped':
        return 'Expédiée';
      case 'delivered':
        return 'Livrée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  };

  /**
   * Traduire le statut de paiement
   * @param {string} status - Statut de paiement en anglais
   * @returns {string} - Statut de paiement traduit en français
   */
  const translatePaymentStatus = (status) => {
    switch (status) {
      case 'paid':
        return 'Payé';
      case 'pending':
        return 'En attente';
      case 'failed':
        return 'Échoué';
      case 'refunded':
        return 'Remboursé';
      default:
        return status;
    }
  };

  /**
   * Ouvrir la modal de mise à jour du statut
   * @param {Object} order - Commande à mettre à jour
   */
  const openUpdateModal = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setShowUpdateModal(true);
  };

  /**
   * Mettre à jour le statut d'une commande
   */
  const updateOrderStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    
    try {
      setProcessing(true);
      
      // Simuler un appel API (à remplacer par un vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour la liste des commandes
      setOrders(prevOrders => prevOrders.map(order => {
        if (order._id === selectedOrder._id) {
          return { ...order, status: newStatus };
        }
        return order;
      }));
      
      setSuccess(`Le statut de la commande ${selectedOrder.orderNumber} a été mis à jour avec succès.`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut de la commande:', err);
      setError('Impossible de mettre à jour le statut de la commande. Veuillez réessayer.');
    } finally {
      setProcessing(false);
      setShowUpdateModal(false);
      setSelectedOrder(null);
      setNewStatus('');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des commandes...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Gestion des commandes</h1>
        <p className="mt-1 text-gray-600">
          Suivez et gérez les commandes des clients.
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

      {/* Filtres */}
      <div className="mb-6 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        <div className="md:w-2/3">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une commande..."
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="processing">En traitement</option>
            <option value="shipped">Expédiées</option>
            <option value="delivered">Livrées</option>
            <option value="cancelled">Annulées</option>
          </select>
        </div>
      </div>

      {/* Liste des commandes */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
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
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paiement
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {order.orderNumber}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.items.length} article{order.items.length > 1 ? 's' : ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {order.user.firstName} {order.user.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.totalAmount.toFixed(2)} €
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(order.status)}`}>
                        {translateStatus(order.status)}
                      </span>
                      {order.trackingNumber && (
                        <div className="text-xs text-gray-500 mt-1">
                          Suivi: {order.trackingNumber}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPaymentStatusBadgeClass(order.paymentStatus)}`}>
                        {translatePaymentStatus(order.paymentStatus)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/admin/orders/${order._id}`}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Détails
                      </Link>
                      <button
                        onClick={() => openUpdateModal(order)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        Modifier statut
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                    {searchTerm || statusFilter ? 'Aucune commande ne correspond à vos critères de recherche.' : 'Aucune commande trouvée.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de mise à jour du statut */}
      {showUpdateModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Mettre à jour le statut</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500 mb-4">
                  Vous êtes sur le point de modifier le statut de la commande {selectedOrder.orderNumber}.
                </p>
                <div>
                  <label htmlFor="newStatus" className="block text-sm font-medium text-gray-700 mb-1">
                    Nouveau statut
                  </label>
                  <select
                    id="newStatus"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  >
                    <option value="pending">En attente</option>
                    <option value="processing">En traitement</option>
                    <option value="shipped">Expédiée</option>
                    <option value="delivered">Livrée</option>
                    <option value="cancelled">Annulée</option>
                  </select>
                </div>
                {newStatus === 'shipped' && !selectedOrder.trackingNumber && (
                  <div className="mt-4">
                    <label htmlFor="trackingNumber" className="block text-sm font-medium text-gray-700 mb-1">
                      Numéro de suivi
                    </label>
                    <input
                      type="text"
                      id="trackingNumber"
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                      placeholder="Entrez le numéro de suivi"
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-end mt-4 space-x-4">
                <button
                  onClick={() => setShowUpdateModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={updateOrderStatus}
                  disabled={processing || newStatus === selectedOrder.status}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                >
                  {processing ? 'Mise à jour...' : 'Mettre à jour'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
