/**
 * Page de détail d'un devis
 * Affiche les informations détaillées d'un devis et permet d'effectuer des actions
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { quoteService } from '../../services/api.service';

/**
 * Composant de la page de détail d'un devis
 * @returns {JSX.Element} - Composant page de détail d'un devis
 */
const QuoteDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(location.state?.success || null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);

  // Charger les détails du devis au chargement de la page
  useEffect(() => {
    fetchQuoteDetails();
  }, [id]);

  /**
   * Récupérer les détails du devis
   */
  const fetchQuoteDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await quoteService.getQuoteById(id);
      setQuote(response.quote);
    } catch (err) {
      console.error('Erreur lors du chargement des détails du devis:', err);
      setError('Impossible de charger les détails du devis. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Formater la date
   * @param {string} dateString - Date au format ISO
   * @returns {string} - Date formatée
   */
  const formatDate = (dateString) => {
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
      case 'expired':
        return 'bg-gray-100 text-gray-800';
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
      case 'expired':
        return 'Expiré';
      default:
        return status;
    }
  };

  /**
   * Accepter le devis
   */
  const acceptQuote = async () => {
    try {
      setProcessingAction(true);
      setError(null);
      
      await quoteService.acceptQuote(id);
      
      // Mettre à jour le devis dans l'état
      setQuote(prevQuote => ({
        ...prevQuote,
        status: 'approved'
      }));
      
      setSuccess('Devis accepté avec succès !');
    } catch (err) {
      console.error('Erreur lors de l\'acceptation du devis:', err);
      setError('Impossible d\'accepter le devis. Veuillez réessayer.');
    } finally {
      setProcessingAction(false);
    }
  };

  /**
   * Rejeter le devis
   */
  const rejectQuote = async () => {
    if (!rejectionReason.trim()) {
      setError('Veuillez fournir une raison pour le rejet du devis.');
      return;
    }
    
    try {
      setProcessingAction(true);
      setError(null);
      
      await quoteService.rejectQuote(id, rejectionReason);
      
      // Mettre à jour le devis dans l'état
      setQuote(prevQuote => ({
        ...prevQuote,
        status: 'rejected',
        rejectionReason
      }));
      
      setSuccess('Devis rejeté avec succès.');
      setShowRejectModal(false);
    } catch (err) {
      console.error('Erreur lors du rejet du devis:', err);
      setError('Impossible de rejeter le devis. Veuillez réessayer.');
    } finally {
      setProcessingAction(false);
    }
  };

  /**
   * Retourner à la liste des devis
   */
  const goBack = () => {
    navigate('/dashboard/quotes');
  };

  /**
   * Créer un nouveau devis basé sur celui-ci
   */
  const createSimilarQuote = () => {
    navigate('/configurator', { 
      state: { 
        fileId: quote.file?._id,
        productId: quote.product?._id,
        materialId: quote.material?._id,
        finishId: quote.finish?._id,
        quantity: quote.quantity
      } 
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des détails du devis...</p>
        </div>
      </div>
    );
  }

  if (error && !quote) {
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
              onClick={fetchQuoteDetails}
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-700">Ce devis n'existe pas ou a été supprimé.</p>
        <button
          onClick={goBack}
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Retour aux devis
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* En-tête avec bouton retour */}
      <div className="mb-6 flex items-center">
        <button
          onClick={goBack}
          className="mr-4 text-gray-500 hover:text-gray-700"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
        </button>
        <h1 className="text-2xl font-semibold text-gray-900">
          Devis {quote.quoteNumber || `#${id.substring(0, 6)}`}
        </h1>
        <span className={`ml-4 px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(quote.status)}`}>
          {translateStatus(quote.status)}
        </span>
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
            </div>
          </div>
        </div>
      )}

      {/* Détails du devis */}
      <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Informations générales</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500">Date de création</p>
              <p className="font-medium">{formatDate(quote.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Validité</p>
              <p className="font-medium">
                {quote.validUntil ? formatDate(quote.validUntil) : '30 jours à partir de la date de création'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Produit</p>
              <p className="font-medium">{quote.product ? quote.product.name : 'Non spécifié'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Fichier</p>
              <p className="font-medium">
                {quote.file ? quote.file.originalName || quote.file.filename : 'Non spécifié'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Spécifications techniques */}
      <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Spécifications techniques</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500">Matériau</p>
              <p className="font-medium">{quote.material ? quote.material.name : 'Non spécifié'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Finition</p>
              <p className="font-medium">{quote.finish ? quote.finish.name : 'Non spécifié'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Couleur</p>
              <div className="flex items-center">
                {quote.color && (
                  <div 
                    className="h-4 w-4 rounded-full mr-2 border border-gray-300" 
                    style={{ backgroundColor: quote.color }}
                  ></div>
                )}
                <p className="font-medium">{quote.color || 'Non spécifié'}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500">Quantité</p>
              <p className="font-medium">{quote.quantity || '1'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Dimensions</p>
              <p className="font-medium">
                {quote.dimensions ? 
                  `${quote.dimensions.x.toFixed(2)} × ${quote.dimensions.y.toFixed(2)} × ${quote.dimensions.z.toFixed(2)} mm` : 
                  'Non spécifié'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Volume</p>
              <p className="font-medium">
                {quote.volume ? `${quote.volume.toFixed(2)} cm³` : 'Non spécifié'}
              </p>
            </div>
          </div>

          {quote.specialInstructions && (
            <div className="mt-6">
              <p className="text-sm text-gray-500">Instructions spéciales</p>
              <p className="font-medium mt-1 p-3 bg-gray-50 rounded-md">{quote.specialInstructions}</p>
            </div>
          )}
        </div>
      </div>

      {/* Détails de prix */}
      <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Détails de prix</h2>
        </div>
        <div className="p-6">
          <div className="flex justify-between items-center mb-2">
            <p className="text-gray-600">Prix unitaire</p>
            <p className="font-medium">{(quote.totalAmount / quote.quantity).toFixed(2)} €</p>
          </div>
          <div className="flex justify-between items-center mb-2">
            <p className="text-gray-600">Quantité</p>
            <p className="font-medium">{quote.quantity}</p>
          </div>
          {quote.discount > 0 && (
            <div className="flex justify-between items-center mb-2">
              <p className="text-gray-600">Remise</p>
              <p className="font-medium text-green-600">-{quote.discount.toFixed(2)} €</p>
            </div>
          )}
          <div className="flex justify-between items-center pt-4 border-t border-gray-200 mt-4">
            <p className="text-lg font-semibold">Total</p>
            <p className="text-lg font-bold">{quote.totalAmount.toFixed(2)} €</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <button
          onClick={createSimilarQuote}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
        >
          Créer un devis similaire
        </button>
        
        {quote.status === 'pending' && (
          <>
            <button
              onClick={() => setShowRejectModal(true)}
              disabled={processingAction}
              className="px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-md shadow-sm hover:bg-red-50 disabled:opacity-50"
            >
              Rejeter
            </button>
            <button
              onClick={acceptQuote}
              disabled={processingAction}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 disabled:opacity-50"
            >
              Accepter
            </button>
          </>
        )}
      </div>

      {/* Modal de rejet */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Rejeter le devis</h3>
              <div className="mt-4">
                <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700">
                  Raison du rejet
                </label>
                <textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows="3"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  placeholder="Veuillez indiquer la raison pour laquelle vous rejetez ce devis..."
                ></textarea>
              </div>
              <div className="flex justify-end mt-4 space-x-4">
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={rejectQuote}
                  disabled={processingAction || !rejectionReason.trim()}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  Rejeter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuoteDetailPage;
