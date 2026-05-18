import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="settings">
      <h1>Settings</h1>
      <div className="settings-section">
        <h2>Profile Information</h2>
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Employee ID:</strong> {user?.employeeId}</p>
        <p><strong>Role:</strong> {user?.role}</p>
        <p><strong>Team:</strong> {user?.team || 'N/A'}</p>
      </div>
      {/* Add more settings as needed */}
    </div>
  );
}