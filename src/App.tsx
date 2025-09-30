import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { DataProvider } from './contexts/DataContext';
import Layout from './components/Layout/Layout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import PatientDashboard from './pages/dashboard/PatientDashboard';
import TechnicianDashboard from './pages/dashboard/TechnicianDashboard';
import DoctorDashboard from './pages/dashboard/DoctorDashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import PatientsPage from './pages/patients/PatientsPage';
import TestsPage from './pages/tests/TestsPage';
import ReportsPage from './pages/reports/ReportsPage';
import AppointmentsPage from './pages/appointments/AppointmentsPage';
import ProfilePage from './pages/profile/ProfilePage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useAuth } from './contexts/AuthContext';

function AppContent() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route index element={<DashboardRouter />} />
                <Route path="/patients" element={<ProtectedRoute roles={['doctor', 'admin', 'technician']}><PatientsPage /></ProtectedRoute>} />
                <Route path="/tests" element={<ProtectedRoute roles={['doctor', 'admin', 'technician']}><TestsPage /></ProtectedRoute>} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/appointments" element={<AppointmentsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

function DashboardRouter() {
  const { user } = useAuth();
  
  switch (user?.role) {
    case 'patient':
      return <PatientDashboard />;
    case 'technician':
      return <TechnicianDashboard />;
    case 'doctor':
      return <DoctorDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <DataProvider>
          <AppContent />
        </DataProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;