import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import TicketDetailModal from '../components/TicketDetailModal';

export default function TicketListPage() {
  const { user } = useAuth();
  const { projectId } = useParams();
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    module: '',
    assignedTo: '',
    dateRange: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [projectId]);

  useEffect(() => {
    applyFilters();
  }, [tickets, filters]);

  const fetchData = async () => {
    try {
      const [projRes, tixRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tickets/project/${projectId}`)
      ]);
      setProject(projRes.data);
      setTickets(tixRes.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const applyFilters = () => {
    let filtered = tickets;
    if (filters.status) filtered = filtered.filter(t => t.status === filters.status);
    if (filters.priority) filtered = filtered.filter(t => t.priority === filters.priority);
    if (filters.module) filtered = filtered.filter(t => t.module === filters.module);
    if (filters.assignedTo) filtered = filtered.filter(t => t.assignedTo?.name === filters.assignedTo);
    setFilteredTickets(filtered);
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

  if (loading) return <div className="ticket-list"><p>Loading tickets...</p></div>;

  return (
    <div className="ticket-list">
      <div className="header">
        <div>
          <button onClick={() => navigate('/projects')} className="back-btn">← Back to Projects</button>
          <h1>{project?.name} — Tickets</h1>
        </div>
        {user.role === 'MANAGER' && (
          <button onClick={() => navigate('/create-ticket', { state: { projectId } })} className="create-btn">
            + Create Ticket
          </button>
        )}
      </div>

      <div className="filters">
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Status</option>
          <option>Open</option>
          <option>Moderation</option>
          <option>Fixing</option>
          <option>Testing</option>
          <option>Resolved</option>
          <option>On Hold</option>
        </select>
        <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All Priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <select value={filters.module} onChange={(e) => setFilters({ ...filters, module: e.target.value })}>
          <option value="">All Modules</option>
          {project?.modules?.map(m => <option key={m}>{m}</option>)}
        </select>
        <input
          type="text"
          placeholder="Assigned To"
          value={filters.assignedTo}
          onChange={(e) => setFilters({ ...filters, assignedTo: e.target.value })}
        />
      </div>

      <div className="tickets-table">
        <table>
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Title</th>
              <th>Module</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTickets.map((t) => (
              <tr key={t._id} onClick={() => setSelectedTicket(t)} className="ticket-row">
                <td>{t.ticketId}</td>
                <td>{t.title}</td>
                <td>{t.module || '-'}</td>
                <td>{getPriorityBadge(t.priority)}</td>
                <td>{getStatusBadge(t.status)}</td>
                <td>{t.assignedTo?.name || 'Unassigned'}</td>
                <td>
                  <button onClick={(e) => { e.stopPropagation(); setSelectedTicket(t); }}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedTicket && (
        <TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onUpdate={fetchData} />
      )}
    </div>
  );
}
