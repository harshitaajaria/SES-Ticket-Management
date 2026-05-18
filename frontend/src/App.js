import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import TicketListPage from './pages/TicketListPage';
import CreateTicketPage from './pages/CreateTicketPage';
import TicketDetailPage from './pages/TicketDetailPage';
import MyTicketsPage from './pages/MyTicketsPage';
import BookmarksPage from './pages/BookmarksPage';
import TeamPage from './pages/TeamPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function ManagerRoute({ children }) {
  const { user } = useAuth();
  return user?.role === 'MANAGER' ? children : <Navigate to="/dashboard" replace />;
}

function CreatorRoute({ children }) {
  const { user } = useAuth();
  return user?.role === 'MANAGER' || user?.role === 'TESTER'
    ? children
    : <Navigate to="/dashboard" replace />;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      {user && (
        <>
          <Sidebar />
          <Header />
        </>
      )}
      <div className={user ? 'main-content' : ''}>
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<ManagerRoute><RegisterPage /></ManagerRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/projects" element={<PrivateRoute><ProjectsPage /></PrivateRoute>} />
          <Route path="/projects/:projectId/tickets" element={<PrivateRoute><TicketListPage /></PrivateRoute>} />
          <Route path="/create-ticket" element={<CreatorRoute><CreateTicketPage /></CreatorRoute>} />
          <Route path="/my-tickets" element={<PrivateRoute><MyTicketsPage /></PrivateRoute>} />
          <Route path="/bookmarks" element={<PrivateRoute><BookmarksPage /></PrivateRoute>} />
          <Route path="/team" element={<ManagerRoute><TeamPage /></ManagerRoute>} />
          <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
          <Route path="/tickets/:id" element={<PrivateRoute><TicketDetailPage /></PrivateRoute>} />
          <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
