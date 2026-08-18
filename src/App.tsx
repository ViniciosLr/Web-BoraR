import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Home } from './pages/Home';
import { Orders } from './pages/Orders';
import { Products } from './pages/Products';
import { CommerceConfig } from './pages/CommerceConfig';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CommerceDashboard } from './pages/admin/CommerceDashboard';
import { UsersList } from './pages/admin/UsersList';
import { OrdersList } from './pages/admin/OrdersList';
import { SupportDashboard } from './pages/admin/SupportDashboard';
import { RepassePage } from './pages/RepassePage';
import { PlanosPage } from './pages/PlanosPage';
import { StatusPage } from './pages/StatusPage';
import { SobrePage } from './pages/SobrePage';
import { PlanosCommerceConfig } from './pages/admin/PlanosCommerceConfig';
import { MinhaAssinatura } from './pages/MinhaAssinatura';
import { RenovarAssinatura } from './pages/RenovarAssinatura'; // 👈 IMPORTADO AQUI
import { PaymentMethod } from './pages/PaymentMethod';
import { useAuth } from './contexts/AuthContext';
// IMPORTAÇÕES DAS PÁGINAS DE CUPONS - CORRIGIDAS
import { CouponsMerchantsPage } from './pages/Couponsmerchantspage'; 
import { CouponsAdminPage } from './pages/admin/Couponsadminpage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* ROTAS PÚBLICAS - Não precisam de login */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
          
          {/* NOVAS ROTAS PÚBLICAS */}
          <Route path="/planos" element={<PlanosPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/sobre" element={<SobrePage />} />
          <Route path="/payment-method" element={<PaymentMethod />} />

          {/* ROTAS PROTEGIDAS (requerem login) */}
          <Route path="/app" element={
            <ProtectedRoute>
              <Layout>
                <RoleBasedDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/app/pedidos" element={
            <ProtectedRoute>
              <Layout>
                <RoleBasedOrders />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/app/produtos" element={
            <ProtectedRoute requiredRoles={['comerciante']}>
              <Layout>
                <Products />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/app/repasse" element={
            <ProtectedRoute requiredRoles={['comerciante']}>
              <Layout>
                <RepassePage />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/app/configuracoes" element={
            <ProtectedRoute>
              <Layout>
                <CommerceConfig />
              </Layout>
            </ProtectedRoute>
          } />

          {/* ROTA PARA MINHA ASSINATURA */}
          <Route path="/app/minha-assinatura" element={
            <ProtectedRoute requiredRoles={['comerciante']}>
              <Layout>
                <MinhaAssinatura />
              </Layout>
            </ProtectedRoute>
          } />

          {/* ROTA PARA RENOVAR ASSINATURA (EM BREVE) */}
          <Route path="/renovar-assinatura" element={
            <ProtectedRoute requiredRoles={['comerciante']}>
              <Layout>
                <RenovarAssinatura />
              </Layout>
            </ProtectedRoute>
          } />

          {/* ROTA DE PLANOS PARA COMERCIANTES LOGADOS (dentro do app) */}
          <Route path="/app/planos" element={
            <ProtectedRoute requiredRoles={['comerciante']}>
              <Layout>
                <PlanosPage />
              </Layout>
            </ProtectedRoute>
          } />

          {/* NOVA ROTA - CUPONS PARA COMERCIANTE */}
          <Route path="/app/cupons" element={
            <ProtectedRoute requiredRoles={['comerciante']}>
              <Layout>
                <CouponsMerchantsPage />
              </Layout>
            </ProtectedRoute>
          } />

          {/* Rotas Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Layout>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/comercios" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Layout>
                <CommerceDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/usuarios" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Layout>
                <UsersList />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/suporte" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Layout>
                <SupportDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/pedidos" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Layout>
                <OrdersList />
              </Layout>
            </ProtectedRoute>
          } />

          {/* ROTA ADMIN - Configuração de Planos e Comércios */}
          <Route path="/admin/planos-comercios" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Layout>
                <PlanosCommerceConfig />
              </Layout>
            </ProtectedRoute>
          } />

          {/* NOVA ROTA - CUPONS PARA ADMIN */}
          <Route path="/admin/cupons" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <Layout>
                <CouponsAdminPage />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/unauthorized" element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Acesso Negado</h1>
                <p className="text-gray-600 mb-4">Você não tem permissão para acessar esta página.</p>
                <a
                  href="/"
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Voltar ao início
                </a>
              </div>
            </div>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

function RoleBasedDashboard() {
  const { user } = useAuth();
  if (user?.role === 'admin') {
    return <AdminDashboard />;
  }
  return <Dashboard />;
}

function RoleBasedOrders() {
  const { user } = useAuth();
  if (user?.role === 'admin') {
    return <OrdersList />;
  }
  return <Orders />;
}

export default App;