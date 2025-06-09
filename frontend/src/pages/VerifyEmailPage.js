/**
 * Page de vérification d'email
 * Permet aux utilisateurs de vérifier leur adresse email après inscription
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import axios from 'axios';

/**
 * Composant de la page de vérification d'email
 * @returns {JSX.Element} - Composant page de vérification d'email
 */
const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const location = useLocation();
  
  // Récupérer le token depuis les paramètres d'URL si non présent dans les paramètres de route
  const queryParams = new URLSearchParams(location.search);
  const queryToken = queryParams.get('token');
  const verificationToken = token || queryToken;
  
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Vérifier le token au chargement de la page
  useEffect(() => {
    const verifyEmail = async () => {
      if (!verificationToken) {
        setError('Aucun token de vérification fourni.');
        setVerifying(false);
        return;
      }

      try {
        console.log(`Tentative de vérification avec token: ${verificationToken}`);
        
        // S'assurer que le token est bien encodé pour l'URL
        const encodedToken = encodeURIComponent(verificationToken);
        console.log(`Token encodé: ${encodedToken}`);
        
        // Appel API réel pour vérifier l'email
        const response = await axios.get(`/api/auth/verify-email/${encodedToken}`);
        
        if (response.data.success) {
          setSuccess(true);
          
          // Rediriger vers la page de connexion après 3 secondes
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        } else {
          setError(response.data.message || 'Une erreur est survenue lors de la vérification.');
        }
      } catch (err) {
        console.error('Erreur lors de la vérification de l\'email:', err);
        setError(err.response?.data?.message || 'Le lien de vérification est invalide ou a expiré.');
      } finally {
        setVerifying(false);
      }
    };
    
    verifyEmail();
  }, [verificationToken, navigate]);

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Vérification de l'adresse email
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Nous vérifions votre adresse email
          </p>
        </div>
        
        {verifying ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : success ? (
          <div className="bg-green-50 border-l-4 border-green-500 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-green-500">✓</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">
                  Votre adresse email a été vérifiée avec succès !
                  Vous allez être redirigé vers la page de connexion.
                </p>
                <Link
                  to="/login"
                  className="mt-2 text-sm font-medium text-green-700 hover:text-green-600"
                >
                  Aller à la page de connexion
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-red-500">⚠️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
                <div className="mt-4">
                  <Link
                    to="/login"
                    className="text-sm font-medium text-red-700 hover:text-red-600 mr-4"
                  >
                    Aller à la connexion
                  </Link>
                  <Link
                    to="/contact"
                    className="text-sm font-medium text-red-700 hover:text-red-600"
                  >
                    Contacter le support
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;
