import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const cards = [
    {
      icon: '📁',
      title: 'Projects',
      desc: 'View and manage your assigned projects',
      action: () => navigate('/projects'),
      color: '#4f46e5',
    },
    {
      icon: '➕',
      title: 'Create Ticket',
      desc: 'Raise a new bug or feature ticket',
      action: () => navigate('/create-ticket'),
      color: '#0891b2',
    },
    {
      icon: '📋',
      title: 'My Pendency',
      desc: 'Tickets assigned to you',
      action: () => navigate('/my-pendency'),
      color: '#d97706',
    },
  ];

  return (
    <div className="container">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: '#111827' }}>
          Welcome back, {user?.name}!
        </h1>
        <p style={{ color: '#6b7280', marginTop: 4 }}>Employee ID: {user?.employeeId}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
        {cards.map((card) => (
          <div
            key={card.title}
            className="card"
            onClick={card.action}
            style={{ cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s', borderTop: `4px solid ${card.color}` }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.12)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}
          >
            <div style={{ fontSize: 36, marginBottom: 12 }}>{card.icon}</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 6 }}>{card.title}</h3>
            <p style={{ color: '#6b7280', fontSize: 14 }}>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
