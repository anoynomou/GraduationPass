// src/components/ProtectedRoute.js
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  // 1. Crucial: Wait until Firebase finishes checking if the user is logged in
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', fontSize: '18px', color: '#4F46E5', fontWeight: '600' }}>
        Verifying Session...
      </div>
    );
  }

  // 2. If no user is authenticated, redirect them to the Sign In page
  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }

  // 3. If authenticated, render the requested page component
  return children;
}