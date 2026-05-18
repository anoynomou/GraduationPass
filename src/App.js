// src/App.js
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Auth from './components/Auth';
import Profile from './components/Profile';
import Chat from './components/Chat';
import CreateListing from './components/CreateListing';
import ProtectedRoute from './components/ProtectedRoute'; // 👈 IMPORT THE GUARD
import Inbox from './components/Inbox';
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* PUBLIC ROUTES - Anyone can view these */}
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />

          {/* PROTECTED ROUTES - Locked down behind the guard */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/create-listing" 
            element={
              <ProtectedRoute>
                <CreateListing />
              </ProtectedRoute>
            } 
          />
<Route path="/inbox" element={
  <ProtectedRoute>
    <Inbox/>
  </ProtectedRoute>
} />

          <Route 
            path="/chat/:chatId" 
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            } 
          />
        
        </Routes>
      </Router>
    </AuthProvider>
  );
}