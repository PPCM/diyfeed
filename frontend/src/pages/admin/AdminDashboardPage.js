/**
 * Page du tableau de bord administrateur
 * Affiche un aperçu des statistiques et activités de la plateforme
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

/**
 * Composant de la page du tableau de bord administrateur
 * @returns {JSX.Element} - Composant page du tableau de bord administrateur
 */
const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    quotes: 0,
    files: 0,
    pendingQuotes: 0,
    approvedQuotes: 0,
    rejectedQuotes: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentQuotes, setRecentQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les données du tableau de bord au chargement de la page
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Dans un environnement réel, ces données proviendraient de l'API
        // Pour l'instant, nous utilisons des données fictives
        
        // Simuler un délai de chargement
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Données fictives pour les statistiques
        setStats({
          users: 42,
          products: 15,
          quotes: 78,
          files: 156,
          pendingQuotes: 12,
          approvedQuotes: 54,
          rejectedQuotes: 12
        });
        
        // Données fictives pour les utilisateurs récents
        setRecentUsers([
          {
            _id: 'u1',
            firstName: 'Jean',
            lastName: 'Dupont',
            email: 'jean.dupont@example.com',
            createdAt: '2025-05-25T10:30:00Z',
            role: 'client'
          },
          {
            _id: 'u2',
            firstName: 'Marie',
            lastName: 'Martin',
            email: 'marie.martin@example.com',
            createdAt: '2025-05-23T14:15:00Z',
            role: 'client'
          },
          {
            _id: 'u3',
            firstName: 'Pierre',
            lastName: 'Bernard',
            email: 'pierre.bernard@example.com',
            createdAt: '2025-05-20T09:45:00Z',
            role: 'client'
          }
        ]);
        
        // Données fictives pour les devis récents
        setRecentQuotes([
          {
            _id: 'q1',
            quoteNumber: 'Q2505001',
            user: {
              firstName: 'Jean',
              lastName: 'Dupont'
            },
            totalAmount: 125.50,
            status: 'pending',
            createdAt: '2025-05-25T10:30:00Z'
          },
          {
            _id: 'q2',
            quoteNumber: 'Q2505002',
            user: {
              firstName: 'Marie',
              lastName: 'Martin'
            },
            totalAmount: 78.20,
            status: 'approved',
            createdAt: '2025-05-23T14:15:00Z'
          },
          {
            _id: 'q3',
            quoteNumber: 'Q2504003',
            user: {
              firstName: 'Pierre',
              lastName: 'Bernard'
            },
            totalAmount: 210.75,
            status: 'rejected',
            createdAt: '2025-04-18T09:45:00Z'
          }
        ]);
      } catch (err) {
        console.error('Erreur lors du chargement des données du tableau de bord:', err);
        setError('Impossible de charger les données du tableau de bord. Veuillez réessayer.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  // Obtenir la classe de badge en fonction du statut
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Traduire le statut
  const translateStatus = (status) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'approved':
        return 'Approuvé';
      case 'rejected':
        return 'Rejeté';
      case 'admin':
        return 'Administrateur';
      case 'client':
        return 'Client';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-red-500">⚠️</span>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
            <button
              className="mt-2 text-sm text-red-600 hover:text-red-500"
              onClick={() => window.location.reload()}
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Tableau de bord administrateur</h1>
        <p className="mt-1 text-gray-600">
          Bienvenue sur le tableau de bord administrateur de DIYFeed.
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-primary-100 rounded-full p-3">
              <span className="text-primary-600 text-xl">👤</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.users}</h3>
              <p className="text-sm text-gray-500">Utilisateurs</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-primary-100 rounded-full p-3">
              <span className="text-primary-600 text-xl">🛠️</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.products}</h3>
              <p className="text-sm text-gray-500">Services</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-primary-100 rounded-full p-3">
              <span className="text-primary-600 text-xl">📄</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.quotes}</h3>
              <p className="text-sm text-gray-500">Devis</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-primary-100 rounded-full p-3">
              <span className="text-primary-600 text-xl">📁</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.files}</h3>
              <p className="text-sm text-gray-500">Fichiers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques des devis */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-yellow-100 rounded-full p-3">
              <span className="text-yellow-600 text-xl">⏳</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.pendingQuotes}</h3>
              <p className="text-sm text-gray-500">Devis en attente</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-green-100 rounded-full p-3">
              <span className="text-green-600 text-xl">✓</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.approvedQuotes}</h3>
              <p className="text-sm text-gray-500">Devis approuvés</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-red-100 rounded-full p-3">
              <span className="text-red-600 text-xl">✗</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.rejectedQuotes}</h3>
              <p className="text-sm text-gray-500">Devis rejetés</p>
            </div>
          </div>
        </div>
      </div>

      {/* Utilisateurs récents */}
      <div className="bg-white rounded-lg shadow mb-8">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Utilisateurs récents</h2>
          <Link
            to="/admin/users"
            className="text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            Voir tous
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nom
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date d'inscription
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rôle
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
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
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                        {translateStatus(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/admin/users/${user._id}`}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        Détails
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                    Aucun utilisateur récent
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Devis récents */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Devis récents</h2>
          <Link
            to="/admin/quotes"
            className="text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            Voir tous
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Numéro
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
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentQuotes.length > 0 ? (
                recentQuotes.map((quote) => (
                  <tr key={quote._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {quote.quoteNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {quote.user.firstName} {quote.user.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(quote.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {quote.totalAmount.toFixed(2)} €
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(quote.status)}`}>
                        {translateStatus(quote.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/admin/quotes/${quote._id}`}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        Détails
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                    Aucun devis récent
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
