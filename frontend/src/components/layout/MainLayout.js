/**
 * Layout principal de l'application
 * Utilisé pour les pages publiques avec navigation et footer
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Layout principal avec navbar et footer
 * @returns {JSX.Element} - Composant layout principal
 */
const MainLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
