/**
 * Pied de page de l'application
 * Affiche les informations de contact, les liens utiles et les mentions légales
 */

import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Composant de pied de page
 * @returns {JSX.Element} - Composant footer
 */
const Footer = () => {
  // Année courante pour le copyright
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Informations sur l'entreprise */}
          <div>
            <h3 className="text-lg font-semibold mb-4">DIYFeed</h3>
            <p className="text-gray-300 mb-4">
              Votre partenaire pour l'impression 3D personnalisée. Nous donnons vie à vos idées avec précision et qualité.
            </p>
            <div className="flex space-x-4">
              <a href="https://facebook.com" className="text-gray-300 hover:text-white" aria-label="Facebook">
                <span>FB</span>
              </a>
              <a href="https://twitter.com" className="text-gray-300 hover:text-white" aria-label="Twitter">
                <span>TW</span>
              </a>
              <a href="https://instagram.com" className="text-gray-300 hover:text-white" aria-label="Instagram">
                <span>IG</span>
              </a>
              <a href="https://linkedin.com" className="text-gray-300 hover:text-white" aria-label="LinkedIn">
                <span>LI</span>
              </a>
            </div>
          </div>

          {/* Liens utiles */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Liens utiles</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/services" className="text-gray-300 hover:text-white">
                  Nos services
                </Link>
              </li>
              <li>
                <Link to="/configurator" className="text-gray-300 hover:text-white">
                  Configurateur
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-gray-300 hover:text-white">
                  Espace client
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <address className="not-italic text-gray-300 space-y-2">
              <p>123 Rue de l'Innovation</p>
              <p>75000 Paris, France</p>
              <p>Email: contact@diyfeed.com</p>
              <p>Tél: +33 1 23 45 67 89</p>
            </address>
          </div>
        </div>

        {/* Mentions légales et copyright */}
        <div className="mt-8 pt-8 border-t border-gray-700 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-300 text-sm">
            &copy; {currentYear} DIYFeed. Tous droits réservés.
          </p>
          <div className="mt-4 md:mt-0 flex space-x-6">
            <Link to="/mentions-legales" className="text-gray-300 hover:text-white text-sm">
              Mentions légales
            </Link>
            <Link to="/confidentialite" className="text-gray-300 hover:text-white text-sm">
              Politique de confidentialité
            </Link>
            <Link to="/cgv" className="text-gray-300 hover:text-white text-sm">
              CGV
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
