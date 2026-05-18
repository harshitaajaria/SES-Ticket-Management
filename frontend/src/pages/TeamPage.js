import React, { useState, useEffect } from 'react';
import api from '../api';
import './TeamPage.css';

export default function TeamPage() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    name: '',
    password: '',
    role: 'DEVELOPER',
    team: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      setFormData({ employeeId: '', name: '', password: '', role: 'DEVELOPER', team: '' });
      setShowForm(false);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="team">
      <h1>Team Management</h1>
      <button onClick={() => setShowForm(!showForm)} className="add-user-btn">
        {showForm ? 'Cancel' : 'Add New User'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="user-form">
          <input
            type="text"
            placeholder="Employee ID"
            value={formData.employeeId}
            onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Full Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
          <select
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          >
            <option>MANAGER</option>
            <option>DEVELOPER</option>
            <option>TESTER</option>
          </select>
          <input
            type="text"
            placeholder="Team"
            value={formData.team}
            onChange={(e) => setFormData({ ...formData, team: e.target.value })}
          />
          <button type="submit">Register User</button>
        </form>
      )}

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Team</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.employeeId}</td>
                <td>{user.name}</td>
                <td>{user.role}</td>
                <td>{user.team || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}