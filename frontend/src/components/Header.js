import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Header.css';

const Header = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };


  return (
    <header className="header">
      <div className="header-left">
        <div className="app-title">TrackFlow</div>
      </div>
      <div className="header-right">
        <div className="notifications">
          <button className="notification-btn" onClick={() => {
            setShowNotifications(!showNotifications);
            setShowUserMenu(false);
          }}>
            🔔
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </button>
          {showNotifications && (
            <div className="notification-dropdown">
              {notifications.length === 0 ? (
                <div className="notification-empty">No notifications</div>
              ) : (
                notifications.map(n => (
                  <div key={n._id} className={`notification-item ${n.read ? 'read' : ''}`} onClick={() => handleNotificationClick(n._id)}>
                    <p>{n.message}</p>
                    <small>{new Date(n.createdAt).toLocaleDateString()}</small>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        <div className="user-menu">
          <button className="user-btn" onClick={() => {
            setShowUserMenu(!showUserMenu);
            setShowNotifications(false);
          }}>
            👤 {user?.name}
          </button>
          {showUserMenu && (
            <div className="user-dropdown">
              <p>{user?.employeeId}</p>
              <p>{user?.role}</p>
              <button onClick={logout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;