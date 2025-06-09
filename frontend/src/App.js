/**
 * Composant principal de l'application DIYFeed
 * Gère le routage et la structure globale de l'application
 */

import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import notificationService from './services/notification.service';

// Layouts
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Pages publiques
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ConfiguratorPage from './pages/ConfiguratorPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import VerifyEmailPage from './pages/VerifyEmailPage';

// Pages du tableau de bord client
import DashboardPage from './pages/dashboard/DashboardPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import FilesPage from './pages/dashboard/FilesPage';
import QuotesPage from './pages/dashboard/QuotesPage';
import QuoteDetailPage from './pages/dashboard/QuoteDetailPage';
import MyStoresPage from './pages/dashboard/MyStoresPage';
import VendorProductsPage from './pages/dashboard/VendorProductsPage';
import VendorOrdersPage from './pages/dashboard/VendorOrdersPage';
import StoreDetailPage from './pages/dashboard/StoreDetailPage';

// Pages admin
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminQuotesPage from './pages/admin/AdminQuotesPage';
import AdminFilesPage from './pages/admin/AdminFilesPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminStoresPage from './pages/admin/AdminStoresPage';
import AdminStoreDetailPage from './pages/admin/AdminStoreDetailPage';

// Composant pour les routes protégées (nécessitant une authentification)
const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Si l'authentification est en cours de chargement, afficher un spinner ou rien
  if (loading) {
    return <div className="flex justify-center items-center h-screen">Chargement...</div>;
  }

  // Si l'utilisateur n'est pas authentifié, rediriger vers la page de connexion
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si un rôle spécifique est requis et que l'utilisateur n'a pas ce rôle, rediriger vers le tableau de bord
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  // Si tout est OK, afficher le contenu protégé
  return children;
};

const App = () => {
  const { checkAuth } = useAuth();

  // Vérifier l'authentification au chargement de l'application
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <>
      {/* Configuration simplifiée du ToastContainer - les options par défaut sont gérées par le service de notification */}
      <ToastContainer />
      <Routes>
      {/* Routes publiques avec le layout principal */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:id" element={<ServiceDetailPage />} />
        <Route path="configurator" element={<ConfiguratorPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="verify-email/:token" element={<VerifyEmailPage />} />
      </Route>

      {/* Routes du tableau de bord client */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="files" element={<FilesPage />} />
        <Route path="quotes" element={<QuotesPage />} />
        <Route path="quotes/:id" element={<QuoteDetailPage />} />
        <Route path="stores" element={<MyStoresPage />} />
        <Route path="stores/:id" element={<StoreDetailPage />} />
        <Route path="vendor-products" element={<VendorProductsPage />} />
        <Route path="vendor-orders" element={<VendorOrdersPage />} />
      </Route>

      {/* Routes du tableau de bord admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <DashboardLayout isAdmin />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="users/:id" element={<AdminUserDetailPage />} />
        <Route path="stores" element={<AdminStoresPage />} />
        <Route path="stores/:id" element={<AdminStoreDetailPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="quotes" element={<AdminQuotesPage />} />
        <Route path="files" element={<AdminFilesPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Route par défaut pour les URLs non trouvées */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
};

export default App;
