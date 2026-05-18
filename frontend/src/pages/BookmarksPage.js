import React, { useState, useEffect } from 'react';
import api from '../api';
import TicketDetailModal from '../components/TicketDetailModal';
import './BookmarksPage.css';

export default function BookmarksPage() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const res = await api.get('/tickets/bookmarks/list');
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleBookmark = async (ticketId) => {
    try {
      await api.post(`/tickets/${ticketId}/bookmark`);
      setTickets(tickets.filter(t => t._id !== ticketId));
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

  return (
    <div className="bookmarks">
      <h1>My Bookmarks</h1>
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
                <td>
                  <button onClick={(e) => { e.stopPropagation(); toggleBookmark(ticket._id); }}>
                    ★
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedTicket && (
        <TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onUpdate={fetchBookmarks} />
      )}
    </div>
  );
}