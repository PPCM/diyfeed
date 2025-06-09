/**
 * Page d'accueil
 * Présente l'application DIYFeed et ses principales fonctionnalités
 */

import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Composant de la page d'accueil
 * @returns {JSX.Element} - Composant page d'accueil
 */
const HomePage = () => {
  // Fonctionnalités principales
  const features = [
    {
      title: 'Impression 3D sur mesure',
      description: 'Faites imprimer vos modèles 3D avec une précision exceptionnelle et dans une variété de matériaux.',
      icon: '🖨️',
    },
    {
      title: 'Devis instantané',
      description: 'Obtenez un devis immédiat grâce à notre configurateur intelligent qui analyse vos fichiers STL.',
      icon: '💰',
    },
    {
      title: 'Gestion de fichiers',
      description: 'Stockez et organisez vos fichiers 3D dans votre espace personnel sécurisé.',
      icon: '📁',
    },
    {
      title: 'Suivi de commande',
      description: 'Suivez l\'état de vos commandes en temps réel, de la validation du devis à la livraison.',
      icon: '📦',
    },
  ];

  // Témoignages clients
  const testimonials = [
    {
      quote: 'DIYFeed a transformé mon processus de prototypage. Je peux maintenant obtenir des pièces de qualité en quelques jours seulement.',
      author: 'Marie L.',
      role: 'Designer industriel',
    },
    {
      quote: 'Le configurateur est incroyablement précis et facile à utiliser. J\'apprécie la transparence des prix et la qualité du service.',
      author: 'Thomas D.',
      role: 'Ingénieur mécanique',
    },
    {
      quote: 'En tant que petite entreprise, DIYFeed nous a permis d\'accéder à des services d\'impression 3D professionnels sans investissement initial.',
      author: 'Sophie M.',
      role: 'Entrepreneur',
    },
  ];

  return (
    <div>
      {/* Hero section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Donnez vie à vos idées avec l'impression 3D
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              DIYFeed vous offre un service d'impression 3D personnalisé, rapide et de haute qualité pour tous vos projets.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/configurator"
                className="btn bg-accent-500 hover:bg-accent-600 text-white px-6 py-3 rounded-lg font-medium text-lg"
              >
                Commencer un projet
              </Link>
              <Link
                to="/services"
                className="btn bg-white text-primary-700 hover:bg-gray-100 px-6 py-3 rounded-lg font-medium text-lg"
              >
                Découvrir nos services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Comment ça marche</h2>
            <p className="mt-4 text-xl text-gray-600">
              Un processus simple en 4 étapes pour réaliser vos projets d'impression 3D
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center text-primary-600 text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">Uploadez votre fichier</h3>
              <p className="text-gray-600">
                Téléchargez votre modèle 3D au format STL sur notre plateforme.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center text-primary-600 text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">Configurez votre projet</h3>
              <p className="text-gray-600">
                Choisissez le matériau, la finition et les options d'impression.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center text-primary-600 text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Recevez votre devis</h3>
              <p className="text-gray-600">
                Obtenez un devis détaillé et validez votre commande.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center text-primary-600 text-2xl font-bold mx-auto mb-4">
                4
              </div>
              <h3 className="text-xl font-semibold mb-2">Recevez votre impression</h3>
              <p className="text-gray-600">
                Nous imprimons et livrons votre projet dans les délais convenus.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Fonctionnalités */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Nos fonctionnalités</h2>
            <p className="mt-4 text-xl text-gray-600">
              Des outils puissants pour simplifier vos projets d'impression 3D
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Témoignages */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Ce que disent nos clients</h2>
            <p className="mt-4 text-xl text-gray-600">
              Découvrez les expériences de ceux qui nous font confiance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="text-primary-600 text-4xl mb-4">"</div>
                <p className="text-gray-700 mb-4 italic">{testimonial.quote}</p>
                <div>
                  <p className="font-semibold">{testimonial.author}</p>
                  <p className="text-gray-600 text-sm">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Prêt à démarrer votre projet ?</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Rejoignez DIYFeed dès aujourd'hui et transformez vos idées en réalité avec notre service d'impression 3D personnalisé.
          </p>
          <Link
            to="/register"
            className="btn bg-white text-primary-700 hover:bg-gray-100 px-6 py-3 rounded-lg font-medium text-lg"
          >
            Créer un compte gratuitement
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
