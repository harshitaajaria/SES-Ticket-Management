import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/projects', label: 'Projects', icon: '📁' },
    { path: '/my-tickets', label: 'My Tickets', icon: '🎫' },
    ...(user?.role === 'MANAGER' || user?.role === 'TESTER' ? [{ path: '/create-ticket', label: 'Raise Ticket', icon: '✚' }] : []),
    { path: '/bookmarks', label: 'Bookmarks', icon: '⭐' },
    ...(user?.role === 'MANAGER' ? [
      { path: '/team', label: 'Team', icon: '👥' },
      { path: '/register', label: 'Register', icon: '🧑‍💼' },
    ] : []),
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <h2>TrackFlow</h2>
        <button onClick={() => setCollapsed(!collapsed)} className="collapse-btn">
          {collapsed ? '▶' : '◀'}
        </button>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="icon">{item.icon}</span>
            {!collapsed && <span className="label">{item.label}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;