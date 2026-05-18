import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0 });
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/tickets/my-tickets');
      const tickets = res.data;
      setTickets(tickets);
      setStats({
        total: tickets.length,
        open: tickets.filter(t => t.status === 'Open').length,
        inProgress: tickets.filter(t => ['Moderation', 'Fixing', 'Testing'].includes(t.status)).length,
        resolved: tickets.filter(t => t.status === 'Resolved').length,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const cards = [
    {
      icon: '🎫',
      title: 'Total Tickets',
      value: stats.total,
      color: '#3498db',
    },
    {
      icon: '🟢',
      title: 'Open',
      value: stats.open,
      color: '#2ecc71',
    },
    {
      icon: '🟡',
      title: 'In Progress',
      value: stats.inProgress,
      color: '#f39c12',
    },
    {
      icon: '🔵',
      title: 'Resolved',
      value: stats.resolved,
      color: '#9b59b6',
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p>Employee ID: {user?.employeeId} | Role: {user?.role}</p>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <div key={card.title} className="stat-card" style={{ borderTopColor: card.color }}>
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-content">
              <h3>{card.value}</h3>
              <p>{card.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-tables">
        {user?.role === 'MANAGER' && (
          <div className="manager-ticket-table">
            <h2>Ticket Ownership</h2>
            <p>Track which user currently holds each ticket.</p>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                    <th>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket._id}>
                      <td>{ticket.ticketId}</td>
                      <td>{ticket.project?.name || 'N/A'}</td>
                      <td>{ticket.status}</td>
                      <td>{ticket.assignedTo?.name || 'Unassigned'}</td>
                      <td>{new Date(ticket.updatedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
