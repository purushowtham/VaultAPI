import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages are lazy-loaded so each becomes its own chunk, keeping the initial
// bundle small (heavy deps like recharts load only when Analytics is opened).
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Projects = lazy(() => import('./pages/Projects'));
const Keys = lazy(() => import('./pages/Keys'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Assistant = lazy(() => import('./pages/Assistant'));
const Settings = lazy(() => import('./pages/Settings'));

// Lightweight fallback shown while a route chunk is fetched.
const RouteFallback = () => (
  <div className="flex items-center justify-center h-screen bg-[#09090b]">
    <div className="h-8 w-8 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Public Auth Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            {/* Protected Dashboard Shell */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* Dashboard Sub-routes */}
              <Route index element={<Dashboard />} />
              <Route path="projects" element={<Projects />} />
              <Route path="keys" element={<Keys />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="assistant" element={<Assistant />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      
      {/* Universal feedback notifications */}
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'text-xs font-semibold font-sans rounded-xl border border-slate-100 shadow-lg text-slate-800',
          duration: 3000,
          style: {
            background: '#ffffff',
            padding: '12px 16px',
          },
          success: {
            iconTheme: {
              primary: '#2563eb',
              secondary: '#ffffff',
            },
          },
        }} 
      />
    </AuthProvider>
  );
}

export default App;
