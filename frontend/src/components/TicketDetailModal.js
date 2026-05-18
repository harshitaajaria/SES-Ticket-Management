import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './TicketDetailModal.css';

export default function TicketDetailModal({ ticket, onClose, onUpdate }) {
  const { user } = useAuth();
  const [ticketDetails, setTicketDetails] = useState(ticket);
  const [status, setStatus] = useState(ticket.status);
  const [effort, setEffort] = useState(ticket.effort);
  const [testStatus, setTestStatus] = useState(ticket.testStatus);
  const [users, setUsers] = useState([]);
  const [newAssignee, setNewAssignee] = useState('');
  const [forwardError, setForwardError] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const res = await api.get(`/tickets/${ticket._id}`);
        setTicketDetails(res.data);
        setStatus(res.data.status);
        setEffort(res.data.effort);
        setTestStatus(res.data.testStatus);
      } catch (err) {
        console.error(err);
      }
    };

    if (ticket?._id) {
      loadDetails();
    }
  }, [ticket]);

  useEffect(() => {
    const currentTicket = ticketDetails || ticket;
    const isResolved = currentTicket.status?.toString().toLowerCase() === 'resolved';
    if (isResolved) {
      const loadUsers = (userList) => {
        const filtered = userList.filter((member) => {
          const memberId = member._id?.toString();
          const assignedId = currentTicket.assignedTo?._id?.toString();
          return memberId && memberId !== assignedId;
        });
        setUsers(filtered);
        setNewAssignee('');
      };

      if (currentTicket.project?.members?.length) {
        loadUsers(currentTicket.project.members);
      } else {
        api.get('/users')
          .then((res) => loadUsers(res.data))
          .catch((err) => console.error(err));
      }
    } else {
      setUsers([]);
      setNewAssignee('');
    }
  }, [ticketDetails, ticket]);

  const handleStatusUpdate = async () => {
    try {
      await api.put(`/tickets/${ticket._id}/status`, { status });
      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEffortUpdate = async () => {
    try {
      await api.put(`/tickets/${ticket._id}/effort`, { effort: Number(effort) || 0 });
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearEffort = async () => {
    try {
      setEffort(0);
      await api.put(`/tickets/${ticket._id}/effort`, { effort: 0 });
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestStatusUpdate = async () => {
    try {
      await api.put(`/tickets/${ticket._id}/test-status`, { testStatus });
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const handleForward = async () => {
    if (!newAssignee) return setForwardError('Please select a user to forward the ticket to.');
    setForwardError('');
    try {
      await api.put(`/tickets/${ticket._id}/assign`, { assignedTo: newAssignee });
      onUpdate();
      onClose();
    } catch (err) {
      setForwardError(err.response?.data?.message || 'Failed to forward ticket');
      console.error(err);
    }
  };

  const canUpdateStatus = user.role === 'DEVELOPER' && ticket.assignedTo?._id === user.id;
  const canUpdateEffort = user.role === 'DEVELOPER' && ticket.assignedTo?._id === user.id;
  const canUpdateTest = user.role === 'TESTER' && ticket.assignedTo?._id === user.id;
  const resolved = ticket.status?.toString().toLowerCase() === 'resolved';
  const canForward = resolved && (user.role === 'MANAGER' || ticket.assignedTo?._id === user.id);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{ticket.ticketId}: {ticket.title}</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>
        <div className="modal-body">
          <div className="ticket-info">
            <p><strong>Description:</strong> {ticket.description}</p>
            <p><strong>Type:</strong> {ticket.type}</p>
            <p><strong>Priority:</strong> {ticket.priority}</p>
            <p><strong>Module:</strong> {ticket.module || 'N/A'}</p>
            <p><strong>Project:</strong> {ticket.project?.name}</p>
            <p><strong>Created By:</strong> {ticket.createdBy?.name}</p>
            <p><strong>Assigned To:</strong> {ticket.assignedTo?.name || 'Unassigned'}</p>
            <p><strong>Created:</strong> {new Date(ticket.createdAt).toLocaleDateString()}</p>
          </div>

          {canUpdateStatus && (
            <div className="update-section">
              <label>Status:</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>Open</option>
                <option>Moderation</option>
                <option>Fixing</option>
                <option>Testing</option>
                <option>Resolved</option>
                <option>On Hold</option>
              </select>
              <button onClick={handleStatusUpdate}>Update Status</button>
            </div>
          )}

          {canUpdateEffort && (
            <div className="update-section">
              <label>Effort (hours):</label>
              <input type="number" value={effort} onChange={(e) => setEffort(e.target.value)} />
              <div className="button-group">
                <button onClick={handleEffortUpdate}>Update Effort</button>
                <button type="button" className="secondary" onClick={handleClearEffort}>
                  Clear Effort
                </button>
              </div>
            </div>
          )}

          {canUpdateTest && (
            <div className="update-section">
              <label>Test Status:</label>
              <select value={testStatus} onChange={(e) => setTestStatus(e.target.value)}>
                <option value="">Not Tested</option>
                <option>Pass</option>
                <option>Fail</option>
              </select>
              <button onClick={handleTestStatusUpdate}>Update Test Status</button>
            </div>
          )}

          {canForward && (
            <div className="update-section">
              <label>Forward Ticket</label>
              <p style={{ margin: '8px 0 10px', color: '#6b7280', fontSize: 13 }}>
                Only users in the same project can receive this ticket.
              </p>
              <select value={newAssignee} onChange={(e) => setNewAssignee(e.target.value)}>
                <option value="">-- Choose user --</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.employeeId})
                  </option>
                ))}
              </select>
              {users.length === 0 && (
                <p style={{ color: '#ef4444', marginTop: 8 }}>No other project members available to forward to.</p>
              )}
              {forwardError && <p className="error-msg">{forwardError}</p>}
              <button onClick={handleForward} disabled={users.length === 0}>Forward Ticket</button>
            </div>
          )}

          <div className="history">
            <h3>Action History</h3>
            <ul>
              {(ticketDetails?.history || ticket.history || []).map((h, i) => (
                <li key={i}>
                  <strong>{h.action}</strong> by {h.user?.name || 'Unknown'} on {new Date(h.timestamp).toLocaleString()}:
                  {' '}{h.details}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}