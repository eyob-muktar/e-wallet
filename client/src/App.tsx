import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import type { Role } from './types';
import type { ReactElement } from 'react';
import AdminDashboard from './pages/AdminDashboard';

interface ProtectedRouteProps {
  children: ReactElement;
  role?: Role;
}

const ProtectedRoute = ({ children, role }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to='/login' />;

  if (role && user.role !== role) {
    return <Navigate to='/' />;
  }

  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path='/login'
            element={<Login />}
          />

          <Route
            path='/dashboard'
            element={
              <ProtectedRoute role='USER'>
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path='/admin'
            element={
              <ProtectedRoute role='ADMIN'>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path='*'
            element={<Navigate to='/login' />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
