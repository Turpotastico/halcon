import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Contexto y Seguridad
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layout
import Layout from './components/Layout';

// Páginas (Asegúrate que las rutas "./pages/..." sean correctas)
import Login from './pages/auth/LoginPage';
import Dashboard from './pages/Dashboard';
import Usuarios from './pages/Usuarios';
import Roles from './pages/Roles';
import Carta from './pages/carta/CartaPage';
import Mesas from './pages/mesas/MesasPage';
import Cocina from './pages/cocina/CocinaPage';
import Barra from './pages/barra/BarraPage';
import Eliminados from './pages/eliminados/EliminadosPage';
import CajaPage from './pages/caja/CajaPage';
import CajaMesas from './pages/caja/CajaMesas';
import MesasPorCobrarPage from './pages/caja/MesasPorCobrarPage';

function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider es obligatorio para que funcione useAuth en Layout y ProtectedRoute */}
      <AuthProvider>
        <Routes>
          
          {/* Ruta Pública: Login */}
          <Route path="/login" element={<Login />} />

          {/* Rutas Privadas: Dentro del Layout */}
          <Route element={<Layout />}>
            
            {/* Redirección Inicial */}
            <Route index element={<Navigate to="/dashboard" replace />} />

            {/* DASHBOARD */}
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />

            {/* USUARIOS */}
            <Route path="/usuarios" element={
              <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPERADMIN']}>
                <Usuarios />
              </ProtectedRoute>
            } />

            {/* ROLES */}
            <Route path="/roles" element={
              <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPERADMIN']}>
                <Roles />
              </ProtectedRoute>
            } />

            {/* MESAS */}
            <Route path="/mesas" element={
              <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPERADMIN', 'MOZO', 'CAJA']}>
                <Mesas />
              </ProtectedRoute>
            } />

            {/* CARTA */}
            <Route path="/carta" element={
              <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPERADMIN', 'CAJERO']}>
                <Carta />
              </ProtectedRoute>
            } />

            {/* COCINA (Nueva) */}
            <Route path="/cocina" element={
              <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPERADMIN', 'COCINA', 'MOZO']}>
                <Cocina />
              </ProtectedRoute>
            } />

            {/* BARRA */}
            <Route path="/barra" element={
              <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPERADMIN', 'BAR', 'MOZO']}>
                <Barra />
              </ProtectedRoute>
            } />

            {/* ELIMINADOS */}
            <Route path="/eliminados" element={
              <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPERADMIN']}>
                <Eliminados />
              </ProtectedRoute>
            } />

            {/* CAJA */}
            <Route path="/caja" element={
              <ProtectedRoute allowedRoles={['CAJA', 'ADMINISTRADOR', 'SUPERADMIN']}>
                <CajaPage />
              </ProtectedRoute>
            } />

            {/* CAJA - COBRAR MESAS */}
            <Route path="/caja/cobrar" element={
              <ProtectedRoute allowedRoles={['CAJA', 'ADMINISTRADOR', 'SUPERADMIN']}>
                <MesasPorCobrarPage />
              </ProtectedRoute>
            } />

          </Route>

          {/* 404 - Redirigir a inicio */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;