import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

const statusClass = { 'Open': 'open', 'In Progress': 'inprogress', 'Testing': 'testing', 'Done': 'done' };
const priorityClass = { 'High': 'high', 'Medium': 'medium', 'Low': 'low' };
const typeClass = { 'Bug': 'bug', 'Feature': 'feature' };

export default function TicketListPage() {
  const { projectId } = useParams();
  const [tickets, setTickets] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${projectId}`),
      api.get(`/tickets/project/${projectId}`),
    ]).then(([proj, tix]) => {
      setProject(proj.data);
      setTickets(tix.data);
      setLoading(false);
    });
  }, [projectId]);

  if (loading) return <div className="container"><p>Loading tickets...</p></div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <button className="btn btn-secondary" onClick={() => navigate('/projects')} style={{ marginBottom: 8, fontSize: 13 }}>
            ← Back to Projects
          </button>
          <h1 className="page-title" style={{ marginBottom: 0 }}>{project?.name} — Tickets</h1>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/create-ticket', { state: { projectId } })}>
          + Create Ticket
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {tickets.length === 0 ? (
          <p style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>No tickets found for this project.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Title</th>
                <th>Type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t._id}>
                  <td style={{ fontWeight: 600, color: '#4f46e5' }}>{t.ticketId}</td>
                  <td>{t.title}</td>
                  <td><span className={`badge badge-${typeClass[t.type]}`}>{t.type}</span></td>
                  <td><span className={`badge badge-${priorityClass[t.priority]}`}>{t.priority}</span></td>
                  <td><span className={`badge badge-${statusClass[t.status]}`}>{t.status}</span></td>
                  <td>{t.assignedTo?.name || '—'}</td>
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
