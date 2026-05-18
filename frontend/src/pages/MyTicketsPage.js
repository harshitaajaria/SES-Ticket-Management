import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import TicketDetailModal from '../components/TicketDetailModal';
import './MyTicketsPage.css';

export default function MyTicketsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    fetchTickets();
  }, [activeTab]);

  const fetchTickets = async () => {
    try {
      let endpoint = '/tickets/my-tickets';
      if (activeTab === 'assigned') endpoint = '/tickets/assigned';
      if (activeTab === 'reported') endpoint = '/tickets/reported';
      if (activeTab === 'on-hold') endpoint = '/tickets/on-hold';
      const res = await api.get(endpoint);
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleBookmark = async (ticketId) => {
    try {
      await api.post(`/tickets/${ticketId}/bookmark`);
      setTickets(tickets.map(t => t._id === ticketId ? { ...t, bookmarked: !t.bookmarked } : t));
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      Open: 'blue',
      Moderation: 'purple',
      Fixing: 'orange',
      Testing: 'yellow',
      Resolved: 'green',
      'On Hold': 'gray'
    };
    return <span className={`badge ${colors[status]}`}>{status}</span>;
  };

  const getPriorityBadge = (priority) => {
    const colors = { High: 'red', Medium: 'orange', Low: 'green' };
    return <span className={`badge ${colors[priority]}`}>{priority}</span>;
  };

  const daysOld = (date) => Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));

  return (
    <div className="my-tickets">
      <h1>My Tickets</h1>
      <div className="tabs">
        <button className={activeTab === 'all' ? 'active' : ''} onClick={() => setActiveTab('all')}>All</button>
        <button className={activeTab === 'assigned' ? 'active' : ''} onClick={() => setActiveTab('assigned')}>Assigned to Me</button>
        <button className={activeTab === 'reported' ? 'active' : ''} onClick={() => setActiveTab('reported')}>Reported by Me</button>
        <button className={activeTab === 'on-hold' ? 'active' : ''} onClick={() => setActiveTab('on-hold')}>On Hold</button>
      </div>
      <div className="ticket-list">
        <table>
          <thead>
            <tr>
              <th>Ticket No</th>
              <th>Title</th>
              <th>Module</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Days Old</th>
              <th>Bookmark</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr key={ticket._id} onClick={() => setSelectedTicket(ticket)} className="ticket-row">
                <td>{ticket.ticketId}</td>
                <td>{ticket.title}</td>
                <td>{ticket.module || '-'}</td>
                <td>{getPriorityBadge(ticket.priority)}</td>
                <td>{getStatusBadge(ticket.status)}</td>
                <td>{ticket.assignedTo?.name || 'Unassigned'}</td>
                <td>{daysOld(ticket.createdAt)}</td>
                <td>
                  <button onClick={(e) => { e.stopPropagation(); toggleBookmark(ticket._id); }}>
                    {ticket.bookmarked ? '★' : '☆'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedTicket && (
        <TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onUpdate={fetchTickets} />
      )}
    </div>
  );
}