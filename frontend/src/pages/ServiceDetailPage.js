/**
 * Page de détail d'un service d'impression 3D
 * Affiche les informations détaillées d'un service
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productService } from '../services/api.service';

/**
 * Composant de la page de détail d'un service
 * @returns {JSX.Element} - Composant page de détail d'un service
 */
const ServiceDetailPage = () => {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les détails du service au chargement de la page
  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await productService.getProductById(id);
        setService(response.product);
      } catch (err) {
        console.error('Erreur lors du chargement des détails du service:', err);
        setError('Impossible de charger les détails du service. Veuillez réessayer.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchServiceDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des détails du service...</p>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-red-500">⚠️</span>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error || "Service non trouvé"}</p>
            <Link
              to="/services"
              className="mt-2 text-sm text-red-600 hover:text-red-500"
            >
              Retour aux services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to="/services"
          className="text-primary-600 hover:text-primary-700 flex items-center"
        >
          <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Retour aux services
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden rounded-lg">
        <div className="md:flex">
          <div className="md:w-1/2">
            <div className="h-64 md:h-full bg-gray-200">
              {service.imageUrl ? (
                <img
                  src={service.imageUrl}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100">
                  <svg className="h-24 w-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                </div>
              )}
            </div>
          </div>
          <div className="md:w-1/2 p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{service.name}</h1>
            <div className="flex items-center mb-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                {service.category}
              </span>
              <span className="ml-4 text-lg font-semibold text-primary-600">
                À partir de {service.basePrice.toFixed(2)} € / {service.priceUnit}
              </span>
            </div>
            <p className="text-gray-700 mb-6">{service.description}</p>
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Délai de production</h3>
              <p className="text-gray-700">
                {service.leadTimeMin === service.leadTimeMax ? 
                  `${service.leadTimeMin} jour(s)` : 
                  `${service.leadTimeMin} à ${service.leadTimeMax} jours`}
              </p>
            </div>
            <Link
              to="/configurator"
              state={{ serviceId: service._id }}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-accent-600 hover:bg-accent-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500"
            >
              Demander un devis
            </Link>
          </div>
        </div>

        <div className="border-t border-gray-200 px-8 py-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Matériaux disponibles</h2>
          {service.materials && service.materials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {service.materials.map((material, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">{material.name}</h3>
                  <p className="text-gray-700 mb-2">{material.description}</p>
                  <p className="text-sm text-gray-500">
                    Multiplicateur de prix: x{material.priceMultiplier.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Aucun matériau spécifié pour ce service.</p>
          )}
        </div>

        <div className="border-t border-gray-200 px-8 py-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Finitions disponibles</h2>
          {service.finishings && service.finishings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {service.finishings.map((finishing, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">{finishing.name}</h3>
                  <p className="text-gray-700 mb-2">{finishing.description}</p>
                  <p className="text-sm text-gray-500">
                    Multiplicateur de prix: x{finishing.priceMultiplier.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Aucune finition spécifiée pour ce service.</p>
          )}
        </div>

        {service.technicalSpecs && Object.keys(service.technicalSpecs).length > 0 && (
          <div className="border-t border-gray-200 px-8 py-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Spécifications techniques</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(service.technicalSpecs).map(([key, value]) => (
                <div key={key} className="flex">
                  <span className="font-medium text-gray-900 w-1/3">{key}:</span>
                  <span className="text-gray-700 w-2/3">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Prêt à donner vie à votre projet ?
        </h2>
        <Link
          to="/configurator"
          state={{ serviceId: service._id }}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-accent-600 hover:bg-accent-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500"
        >
          Commencer un devis
        </Link>
      </div>
    </div>
  );
};

export default ServiceDetailPage;
