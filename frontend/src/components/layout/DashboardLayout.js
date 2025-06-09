/**
 * Layout du tableau de bord
 * Utilisé pour les pages du tableau de bord client et admin
 */

import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Layout du tableau de bord avec sidebar
 * @param {Object} props - Propriétés du composant
 * @param {boolean} props.isAdmin - Indique si c'est le tableau de bord admin
 * @returns {JSX.Element} - Composant layout du tableau de bord
 */
const DashboardLayout = ({ isAdmin = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Liens de navigation pour le tableau de bord client
  const clientNavLinks = [
    { name: 'Tableau de bord', path: '/dashboard', icon: 'home' },
    { name: 'Mes fichiers', path: '/dashboard/files', icon: 'file' },
    { name: 'Mes devis', path: '/dashboard/quotes', icon: 'document-text' },
    { name: 'Mon profil', path: '/dashboard/profile', icon: 'user' },
  ];

  // Liens de navigation pour le tableau de bord vendeur
  const vendorNavLinks = [
    { name: 'Tableau de bord', path: '/dashboard', icon: 'home' },
    { name: 'Mes boutiques', path: '/dashboard/stores', icon: 'store' },
    { name: 'Mes produits', path: '/dashboard/vendor-products', icon: 'cube' },
    { name: 'Commandes reçues', path: '/dashboard/vendor-orders', icon: 'shopping-cart' },
    { name: 'Mes fichiers', path: '/dashboard/files', icon: 'file' },
    { name: 'Mes devis', path: '/dashboard/quotes', icon: 'document-text' },
    { name: 'Mon profil', path: '/dashboard/profile', icon: 'user' },
  ];

  // Liens de navigation pour le tableau de bord admin
  const adminNavLinks = [
    { name: 'Tableau de bord', path: '/admin', icon: 'home' },
    { name: 'Utilisateurs', path: '/admin/users', icon: 'users' },
    { name: 'Boutiques', path: '/admin/stores', icon: 'store' },
    { name: 'Produits', path: '/admin/products', icon: 'cube' },
    { name: 'Devis', path: '/admin/quotes', icon: 'document-text' },
    { name: 'Commandes', path: '/admin/orders', icon: 'shopping-cart' },
    { name: 'Fichiers', path: '/admin/files', icon: 'file' },
    { name: 'Paramètres', path: '/admin/settings', icon: 'cog' },
  ];

  // Sélectionner les liens en fonction du type de tableau de bord et du rôle de l'utilisateur
  let navLinks = clientNavLinks;
  
  // Afficher des informations de débogage sur l'utilisateur et son rôle
  console.log('User info:', user ? { id: user._id, role: user.role, email: user.email } : 'No user');
  
  if (isAdmin) {
    console.log('Using admin navigation links');
    navLinks = adminNavLinks;
  } else if (user && (user.role === 'vendor' || user.isVendor)) {
    // Accepter soit role='vendor' soit la propriété isVendor
    console.log('Using vendor navigation links');
    navLinks = vendorNavLinks;
  } else {
    console.log('Using client navigation links');
  }

  /**
   * Gérer la déconnexion
   */
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  /**
   * Rendre l'icône correspondante
   * @param {string} icon - Nom de l'icône
   * @returns {JSX.Element} - Composant icône
   */
  const renderIcon = (icon) => {
    // Utilisation d'une classe CSS pour afficher une icône sans texte
    return <span className={`mr-3 icon-${icon}`} aria-hidden="true"></span>;
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar mobile */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
        <div className="fixed inset-y-0 left-0 flex flex-col w-64 bg-primary-800 text-white">
          <div className="flex items-center justify-between h-16 px-4 border-b border-primary-700">
            <span className="text-xl font-semibold">DIYFeed</span>
            <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-md hover:bg-primary-700">
              <span>×</span>
            </button>
          </div>
          <nav className="flex-1 px-2 py-4 overflow-y-auto">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 mt-2 text-sm rounded-md ${
                    isActive 
                      ? 'bg-primary-600 text-white font-medium' 
                      : 'text-gray-100 hover:bg-primary-700 hover:text-white'
                  }`
                }
                end={link.path === '/dashboard' || link.path === '/admin'}
              >
                {renderIcon(link.icon)}
                {link.name}
              </NavLink>
            ))}
          </nav>
          <div className="p-4 border-t border-primary-700">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm rounded-md text-gray-100 hover:bg-primary-600 hover:text-white"
            >
              {renderIcon('logout')}
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar desktop */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:bg-primary-800 lg:text-white">
        <div className="flex items-center h-16 px-4 border-b border-primary-700">
          <span className="text-xl font-semibold">DIYFeed</span>
        </div>
        <nav className="flex-1 px-2 py-4 overflow-y-auto">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-2 mt-2 text-sm rounded-md ${
                  isActive 
                    ? 'bg-primary-600 text-white font-medium' 
                    : 'text-gray-100 hover:bg-primary-700 hover:text-white'
                }`
              }
              end={link.path === '/dashboard' || link.path === '/admin'}
            >
              {renderIcon(link.icon)}
              {link.name}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-primary-700">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-sm rounded-md text-gray-100 hover:bg-primary-600 hover:text-white"
          >
            {renderIcon('logout')}
            Déconnexion
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1 text-gray-500 lg:hidden"
            >
              <span>☰</span>
            </button>
            <div className="flex items-center">
              <span className="ml-2 text-sm font-medium text-gray-700">
                {user?.firstName} {user?.lastName}
              </span>
            </div>
          </div>
        </header>

        {/* Contenu */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
