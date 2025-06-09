/**
 * Page du tableau de bord client
 * Affiche un résumé des activités et des statistiques de l'utilisateur
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

/**
 * Composant de la page du tableau de bord
 * @returns {JSX.Element} - Composant page du tableau de bord
 */
const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    files: 0,
    quotes: 0,
    pendingQuotes: 0,
    approvedQuotes: 0
  });
  const [recentQuotes, setRecentQuotes] = useState([]);
  const [recentFiles, setRecentFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les données du tableau de bord
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Dans un environnement réel, ces données proviendraient de l'API
        // Pour l'instant, nous utilisons des données fictives
        
        // Simuler un délai de chargement
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Données fictives pour les statistiques
        setStats({
          files: 12,
          quotes: 8,
          pendingQuotes: 3,
          approvedQuotes: 4
        });
        
        // Données fictives pour les devis récents
        setRecentQuotes([
          {
            _id: 'q1',
            quoteNumber: 'Q2505001',
            totalAmount: 125.50,
            status: 'pending',
            createdAt: '2025-05-25T10:30:00Z'
          },
          {
            _id: 'q2',
            quoteNumber: 'Q2505002',
            totalAmount: 78.20,
            status: 'approved',
            createdAt: '2025-05-23T14:15:00Z'
          },
          {
            _id: 'q3',
            quoteNumber: 'Q2504003',
            totalAmount: 210.75,
            status: 'approved',
            createdAt: '2025-04-18T09:45:00Z'
          }
        ]);
        
        // Données fictives pour les fichiers récents
        setRecentFiles([
          {
            _id: 'f1',
            originalName: 'support-piece.stl',
            createdAt: '2025-05-27T16:20:00Z',
            size: '2.5 MB'
          },
          {
            _id: 'f2',
            originalName: 'prototype-v2.stl',
            createdAt: '2025-05-26T11:10:00Z',
            size: '4.8 MB'
          },
          {
            _id: 'f3',
            originalName: 'boitier-final.stl',
            createdAt: '2025-05-22T09:30:00Z',
            size: '3.2 MB'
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
      case 'draft':
        return 'Brouillon';
      case 'expired':
        return 'Expiré';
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
        <h1 className="text-2xl font-semibold text-gray-900">Tableau de bord</h1>
        <p className="mt-1 text-gray-600">
          Bienvenue, {user?.firstName} ! Voici un aperçu de votre activité.
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-primary-100 rounded-full p-3">
              <span className="text-primary-600 text-xl">📄</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">{stats.quotes}</h3>
              <p className="text-sm text-gray-500">Devis total</p>
            </div>
          </div>
        </div>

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
      </div>

      {/* Devis récents */}
      <div className="bg-white rounded-lg shadow mb-8">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Devis récents</h2>
          <Link
            to="/dashboard/quotes"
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
                        to={`/dashboard/quotes/${quote._id}`}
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
                    Aucun devis récent
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fichiers récents */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Fichiers récents</h2>
          <Link
            to="/dashboard/files"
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
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Taille
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentFiles.length > 0 ? (
                recentFiles.map((file) => (
                  <tr key={file._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {file.originalName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(file.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {file.size}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/dashboard/files?id=${file._id}`}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Détails
                      </Link>
                      <Link
                        to="/configurator"
                        state={{ fileId: file._id }}
                        className="text-accent-600 hover:text-accent-900"
                      >
                        Utiliser
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                    Aucun fichier récent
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

export default DashboardPage;
