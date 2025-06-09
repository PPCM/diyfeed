/**
 * Page d'administration des devis
 * Permet aux administrateurs de gérer les devis des clients
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quoteService } from '../../services/api.service';

/**
 * Composant de la page d'administration des devis
 * @returns {JSX.Element} - Composant page d'administration des devis
 */
const AdminQuotesPage = () => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseType, setResponseType] = useState('');
  const [responseMessage, setResponseMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  // Charger les devis au chargement de la page
  useEffect(() => {
    fetchQuotes();
  }, []);

  /**
   * Récupérer la liste des devis
   */
  const fetchQuotes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Dans un environnement réel, ces données proviendraient de l'API
      // Pour l'instant, nous utilisons des données fictives
      
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Données fictives pour les devis
      const mockQuotes = [
        {
          _id: 'q1',
          quoteNumber: 'Q2505001',
          user: {
            _id: 'u1',
            firstName: 'Jean',
            lastName: 'Dupont',
            email: 'jean.dupont@example.com'
          },
          product: {
            _id: 'p1',
            name: 'Impression 3D FDM Standard'
          },
          material: {
            name: 'PLA'
          },
          finish: {
            name: 'Brut'
          },
          file: {
            originalName: 'support-piece.stl'
          },
          quantity: 2,
          totalAmount: 125.50,
          status: 'pending',
          createdAt: '2025-05-25T10:30:00Z',
          dimensions: {
            x: 100,
            y: 50,
            z: 25
          },
          volume: 125,
          specialInstructions: 'Couleur rouge si possible.'
        },
        {
          _id: 'q2',
          quoteNumber: 'Q2505002',
          user: {
            _id: 'u2',
            firstName: 'Marie',
            lastName: 'Martin',
            email: 'marie.martin@example.com'
          },
          product: {
            _id: 'p2',
            name: 'Impression 3D SLA Haute Précision'
          },
          material: {
            name: 'Résine standard'
          },
          finish: {
            name: 'Poli'
          },
          file: {
            originalName: 'prototype-v2.stl'
          },
          quantity: 1,
          totalAmount: 78.20,
          status: 'approved',
          createdAt: '2025-05-23T14:15:00Z',
          dimensions: {
            x: 80,
            y: 40,
            z: 20
          },
          volume: 64,
          specialInstructions: ''
        },
        {
          _id: 'q3',
          quoteNumber: 'Q2504003',
          user: {
            _id: 'u3',
            firstName: 'Pierre',
            lastName: 'Bernard',
            email: 'pierre.bernard@example.com'
          },
          product: {
            _id: 'p1',
            name: 'Impression 3D FDM Standard'
          },
          material: {
            name: 'ABS'
          },
          finish: {
            name: 'Poncé'
          },
          file: {
            originalName: 'boitier-final.stl'
          },
          quantity: 5,
          totalAmount: 210.75,
          status: 'rejected',
          createdAt: '2025-04-18T09:45:00Z',
          rejectionReason: 'Le modèle présente des problèmes structurels qui le rendent difficile à imprimer.',
          dimensions: {
            x: 120,
            y: 60,
            z: 30
          },
          volume: 216,
          specialInstructions: 'Besoin d\'une résistance élevée à la chaleur.'
        },
        {
          _id: 'q4',
          quoteNumber: 'Q2505004',
          user: {
            _id: 'u4',
            firstName: 'Sophie',
            lastName: 'Petit',
            email: 'sophie.petit@example.com'
          },
          product: {
            _id: 'p3',
            name: 'Finition Professionnelle'
          },
          material: null,
          finish: {
            name: 'Peinture acrylique'
          },
          file: {
            originalName: 'figurine.stl'
          },
          quantity: 1,
          totalAmount: 45.00,
          status: 'pending',
          createdAt: '2025-05-26T16:20:00Z',
          dimensions: {
            x: 50,
            y: 30,
            z: 80
          },
          volume: 120,
          specialInstructions: 'Couleur bleue avec détails dorés.'
        },
        {
          _id: 'q5',
          quoteNumber: 'Q2505005',
          user: {
            _id: 'u5',
            firstName: 'Thomas',
            lastName: 'Durand',
            email: 'thomas.durand@example.com'
          },
          product: {
            _id: 'p2',
            name: 'Impression 3D SLA Haute Précision'
          },
          material: {
            name: 'Résine transparente'
          },
          finish: {
            name: 'Brut'
          },
          file: {
            originalName: 'lentille-optique.stl'
          },
          quantity: 3,
          totalAmount: 147.60,
          status: 'approved',
          createdAt: '2025-05-24T11:10:00Z',
          dimensions: {
            x: 40,
            y: 40,
            z: 10
          },
          volume: 16,
          specialInstructions: 'Besoin d\'une transparence maximale.'
        }
      ];
      
      setQuotes(mockQuotes);
    } catch (err) {
      console.error('Erreur lors du chargement des devis:', err);
      setError('Impossible de charger les devis. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filtrer les devis en fonction du terme de recherche et du statut
   * @returns {Array} - Liste des devis filtrés
   */
  const filteredQuotes = quotes.filter(quote => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (
      quote.quoteNumber.toLowerCase().includes(searchLower) ||
      `${quote.user.firstName} ${quote.user.lastName}`.toLowerCase().includes(searchLower) ||
      quote.user.email.toLowerCase().includes(searchLower) ||
      (quote.product && quote.product.name.toLowerCase().includes(searchLower)) ||
      (quote.file && quote.file.originalName.toLowerCase().includes(searchLower))
    );
    
    const matchesStatus = statusFilter ? quote.status === statusFilter : true;
    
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
   * @param {string} status - Statut du devis
   * @returns {string} - Classe CSS pour le badge
   */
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

  /**
   * Traduire le statut
   * @param {string} status - Statut du devis en anglais
   * @returns {string} - Statut traduit en français
   */
  const translateStatus = (status) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'approved':
        return 'Approuvé';
      case 'rejected':
        return 'Rejeté';
      default:
        return status;
    }
  };

  /**
   * Ouvrir la modal de réponse
   * @param {Object} quote - Devis à traiter
   * @param {string} type - Type de réponse ('approve' ou 'reject')
   */
  const openResponseModal = (quote, type) => {
    setSelectedQuote(quote);
    setResponseType(type);
    setResponseMessage(type === 'reject' ? '' : 'Votre devis a été approuvé. Nous vous contacterons prochainement pour organiser la production.');
    setShowResponseModal(true);
  };

  /**
   * Répondre à un devis (approuver ou rejeter)
   */
  const respondToQuote = async () => {
    if (!selectedQuote || !responseType) return;
    
    try {
      setProcessing(true);
      
      // Simuler un appel API (à remplacer par un vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mettre à jour la liste des devis
      setQuotes(prevQuotes => prevQuotes.map(quote => {
        if (quote._id === selectedQuote._id) {
          const updatedQuote = { 
            ...quote, 
            status: responseType === 'approve' ? 'approved' : 'rejected'
          };
          
          if (responseType === 'reject') {
            updatedQuote.rejectionReason = responseMessage;
          }
          
          return updatedQuote;
        }
        return quote;
      }));
      
      setSuccess(`Le devis ${selectedQuote.quoteNumber} a été ${responseType === 'approve' ? 'approuvé' : 'rejeté'} avec succès.`);
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erreur lors de la réponse au devis:', err);
      setError(`Impossible de ${responseType === 'approve' ? 'approuver' : 'rejeter'} le devis. Veuillez réessayer.`);
    } finally {
      setProcessing(false);
      setShowResponseModal(false);
      setSelectedQuote(null);
      setResponseType('');
      setResponseMessage('');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des devis...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Gestion des devis</h1>
        <p className="mt-1 text-gray-600">
          Gérez les devis des clients et répondez à leurs demandes.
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
              placeholder="Rechercher un devis..."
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
            <option value="approved">Approuvés</option>
            <option value="rejected">Rejetés</option>
          </select>
        </div>
      </div>

      {/* Liste des devis */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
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
                  Service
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
              {filteredQuotes.length > 0 ? (
                filteredQuotes.map((quote) => (
                  <tr key={quote._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {quote.quoteNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {quote.user.firstName} {quote.user.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {quote.user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {quote.product ? quote.product.name : 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {quote.file ? quote.file.originalName : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(quote.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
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
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Détails
                      </Link>
                      {quote.status === 'pending' && (
                        <>
                          <button
                            onClick={() => openResponseModal(quote, 'approve')}
                            className="text-green-600 hover:text-green-900 mr-4"
                          >
                            Approuver
                          </button>
                          <button
                            onClick={() => openResponseModal(quote, 'reject')}
                            className="text-red-600 hover:text-red-900"
                          >
                            Rejeter
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                    {searchTerm || statusFilter ? 'Aucun devis ne correspond à vos critères de recherche.' : 'Aucun devis trouvé.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de réponse au devis */}
      {showResponseModal && selectedQuote && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {responseType === 'approve' ? 'Approuver le devis' : 'Rejeter le devis'}
              </h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500 mb-4">
                  {responseType === 'approve' ? 
                    `Vous êtes sur le point d'approuver le devis ${selectedQuote.quoteNumber} pour ${selectedQuote.user.firstName} ${selectedQuote.user.lastName}.` : 
                    `Vous êtes sur le point de rejeter le devis ${selectedQuote.quoteNumber} pour ${selectedQuote.user.firstName} ${selectedQuote.user.lastName}.`
                  }
                </p>
                <div>
                  <label htmlFor="responseMessage" className="block text-sm font-medium text-gray-700 mb-1">
                    {responseType === 'approve' ? 'Message d\'approbation' : 'Raison du rejet'}
                  </label>
                  <textarea
                    id="responseMessage"
                    value={responseMessage}
                    onChange={(e) => setResponseMessage(e.target.value)}
                    rows="4"
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    placeholder={responseType === 'approve' ? 'Message optionnel' : 'Veuillez indiquer la raison du rejet'}
                    required={responseType === 'reject'}
                  ></textarea>
                </div>
              </div>
              <div className="flex justify-end mt-4 space-x-4">
                <button
                  onClick={() => setShowResponseModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={respondToQuote}
                  disabled={processing || (responseType === 'reject' && !responseMessage.trim())}
                  className={`px-4 py-2 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 ${
                    responseType === 'approve' ? 
                    'bg-green-600 hover:bg-green-700 focus:ring-green-500' : 
                    'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                  }`}
                >
                  {processing ? 'Traitement...' : responseType === 'approve' ? 'Approuver' : 'Rejeter'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminQuotesPage;
