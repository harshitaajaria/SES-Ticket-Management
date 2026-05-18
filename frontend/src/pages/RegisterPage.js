import React, { useState, useEffect } from 'react';
import api from '../api';

function createRandomEmployeeId() {
  return `emp${Math.floor(1000 + Math.random() * 9000)}`;
}

function createRandomPassword() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export default function RegisterPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ employeeId: '', name: '', password: '', role: 'DEVELOPER', team: '' });
  const [generatedCreds, setGeneratedCreds] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleGenerate = () => {
    const employeeId = createRandomEmployeeId();
    const password = createRandomPassword();
    setForm((prev) => ({ ...prev, employeeId, password }));
    setGeneratedCreds({ employeeId, password });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register', {
        ...form,
        employeeId: form.employeeId.trim(),
      });
      setForm({ employeeId: '', name: '', password: '', role: 'DEVELOPER', team: '' });
      setGeneratedCreds(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register">
      <h1>User Registration</h1>
      <div className="register-content">
        <div className="register-form">
          <h2>Register New User</h2>
          <p style={{ marginBottom: 16, color: '#6b7280' }}>
            Only signed-in managers can create new users. Use the button below to auto-generate credentials.
          </p>
          <button type="button" className="btn btn-secondary" onClick={handleGenerate} style={{ marginBottom: 20 }}>
            Generate employee ID & password
          </button>
          {generatedCreds && (
            <div className="generated-credentials" style={{ marginBottom: 16, padding: 12, background: '#f8fafc', borderRadius: 8 }}>
              <p><strong>Generated Employee ID:</strong> {generatedCreds.employeeId}</p>
              <p><strong>Generated Password:</strong> {generatedCreds.password}</p>
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Employee ID</label>
              <input
                type="text"
                placeholder="e.g. emp001"
                value={form.employeeId}
                onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option>MANAGER</option>
                <option>DEVELOPER</option>
                <option>TESTER</option>
              </select>
            </div>
            <div className="form-group">
              <label>Team</label>
              <input
                type="text"
                placeholder="Team name"
                value={form.team}
                onChange={(e) => setForm({ ...form, team: e.target.value })}
              />
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register User'}
            </button>
          </form>
        </div>
        <div className="users-list">
          <h2>Registered Users</h2>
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
    </div>
  );
}
