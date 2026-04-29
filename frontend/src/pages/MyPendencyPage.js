import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const statusClass = { 'Open': 'open', 'In Progress': 'inprogress', 'Testing': 'testing', 'Done': 'done' };
const priorityClass = { 'High': 'high', 'Medium': 'medium', 'Low': 'low' };
const typeClass = { 'Bug': 'bug', 'Feature': 'feature' };

export default function MyPendencyPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/tickets/my-pendency').then(({ data }) => {
      setTickets(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h1 className="page-title">My Pendency</h1>
      <p style={{ color: '#6b7280', marginBottom: 20, fontSize: 14 }}>
        Tickets assigned to you — {tickets.length} total
      </p>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {tickets.length === 0 ? (
          <p style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>
            No tickets assigned to you.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Title</th>
                <th>Project</th>
                <th>Type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t._id}>
                  <td style={{ fontWeight: 600, color: '#4f46e5' }}>{t.ticketId}</td>
                  <td>{t.title}</td>
                  <td style={{ color: '#6b7280' }}>{t.project?.name}</td>
                  <td><span className={`badge badge-${typeClass[t.type]}`}>{t.type}</span></td>
                  <td><span className={`badge badge-${priorityClass[t.priority]}`}>{t.priority}</span></td>
                  <td><span className={`badge badge-${statusClass[t.status]}`}>{t.status}</span></td>
                  <td>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '4px 12px', fontSize: 13 }}
                      onClick={() => navigate(`/tickets/${t._id}`)}
                    >
                      👁 View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
