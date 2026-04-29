import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

const STATUSES = ['Open', 'In Progress', 'Testing', 'Done'];
const statusClass = { 'Open': 'open', 'In Progress': 'inprogress', 'Testing': 'testing', 'Done': 'done' };
const typeClass = { 'Bug': 'bug', 'Feature': 'feature' };
const priorityClass = { 'High': 'high', 'Medium': 'medium', 'Low': 'low' };

export default function TicketDetailPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/tickets/${id}`).then(({ data }) => {
      setTicket(data);
      setLoading(false);
    });
  }, [id]);

  const updateStatus = async (status) => {
    setUpdating(true);
    const { data } = await api.put(`/tickets/${id}/status`, { status });
    setTicket((prev) => ({ ...prev, status: data.status }));
    setUpdating(false);
  };

  if (loading) return <div className="container"><p>Loading ticket...</p></div>;
  if (!ticket) return <div className="container"><p>Ticket not found.</p></div>;

  return (
    <div className="container" style={{ maxWidth: 700 }}>
      <button className="btn btn-secondary" onClick={() => navigate(-1)} style={{ marginBottom: 16, fontSize: 13 }}>
        ← Back
      </button>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <p style={{ color: '#4f46e5', fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{ticket.ticketId}</p>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827' }}>{ticket.title}</h1>
          </div>
          <span className={`badge badge-${statusClass[ticket.status]}`} style={{ fontSize: 13, padding: '5px 14px' }}>
            {ticket.status}
          </span>
        </div>

        {ticket.description && (
          <div style={{ marginBottom: 24, padding: 16, background: '#f9fafb', borderRadius: 6 }}>
            <p style={{ color: '#374151', lineHeight: 1.6 }}>{ticket.description}</p>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Type', value: <span className={`badge badge-${typeClass[ticket.type]}`}>{ticket.type}</span> },
            { label: 'Priority', value: <span className={`badge badge-${priorityClass[ticket.priority]}`}>{ticket.priority}</span> },
            { label: 'Project', value: ticket.project?.name },
            { label: 'Created By', value: `${ticket.createdBy?.name} (${ticket.createdBy?.employeeId})` },
            { label: 'Assigned To', value: ticket.assignedTo ? `${ticket.assignedTo.name} (${ticket.assignedTo.employeeId})` : 'Unassigned' },
            { label: 'Created At', value: new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
          ].map(({ label, value }) => (
            <div key={label}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 4 }}>{label}</p>
              <div style={{ fontSize: 14, color: '#111827' }}>{value}</div>
            </div>
          ))}
        </div>

        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>Update Status:</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {STATUSES.map((s) => (
              <button
                key={s}
                className={`btn ${ticket.status === s ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => updateStatus(s)}
                disabled={updating || ticket.status === s}
                style={{ fontSize: 13 }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
