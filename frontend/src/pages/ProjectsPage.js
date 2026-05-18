import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './ProjectsPage.css';

let ProjectDetailModal;

const ProjectDetailModalComponent = ({ project, onClose, onUpdate }) => {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState([]);
  const [projectMembers, setProjectMembers] = useState(project.members || []);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllUsers();
  }, []);

  const fetchAllUsers = async () => {
    try {
      const res = await api.get('/users');
      setAllUsers(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUser) return;
    setLoading(true);
    try {
      const res = await api.put(`/projects/${project._id}/add-member`, { memberId: selectedUser });
      setProjectMembers(res.data.members);
      setSelectedUser('');
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the project?')) return;
    setLoading(true);
    try {
      const res = await api.put(`/projects/${project._id}/remove-member`, { memberId });
      setProjectMembers(res.data.members);
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const availableUsers = allUsers.filter(
    (u) => !projectMembers.some((m) => m._id?.toString() === u._id?.toString())
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{project.name} — Members</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>
        <div className="modal-body">
          <div className="members-list">
            <h3>Team Members ({projectMembers.length})</h3>
            {projectMembers.length === 0 ? (
              <p className="empty-message">No members assigned yet</p>
            ) : (
              <ul>
                {projectMembers.map((member) => (
                  <li key={member._id} className="member-item">
                    <div className="member-info">
                      <strong>{member.name}</strong>
                      <small>{member.employeeId}</small>
                    </div>
                    {user.role === 'MANAGER' && (
                      <button
                        onClick={() => handleRemoveMember(member._id)}
                        disabled={loading}
                        className="remove-btn"
                      >
                        Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {user.role === 'MANAGER' && availableUsers.length > 0 && (
            <div className="add-member-section">
              <h3>Add Members</h3>
              <div className="add-member-form">
                <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
                  <option value="">-- Select user --</option>
                  {availableUsers.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.employeeId})
                    </option>
                  ))}
                </select>
                <button onClick={handleAddMember} disabled={!selectedUser || loading}>
                  Add Member
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

ProjectDetailModal = ProjectDetailModalComponent;

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    modules: [],
    members: [],
    deadline: '',
    status: 'Active'
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', formData);
      setFormData({ name: '', description: '', modules: [], members: [], deadline: '', status: 'Active' });
      setShowCreateForm(false);
      fetchProjects();
    } catch (err) {
      console.error(err);
    }
  };

  const getProgress = async (projectId) => {
    try {
      const res = await api.get(`/projects/${projectId}/stats`);
      return res.data;
    } catch (err) {
      return { total: 0, resolved: 0 };
    }
  };

  if (loading) return <div className="projects"><p>Loading projects...</p></div>;

  return (
    <div className="projects">
      <div className="projects-header">
        <h1>Projects</h1>
        {user.role === 'MANAGER' && (
          <button onClick={() => setShowCreateForm(!showCreateForm)} className="create-btn">
            {showCreateForm ? 'Cancel' : 'Create Project'}
          </button>
        )}
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateProject} className="create-form">
          <input
            type="text"
            placeholder="Project Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <input
            type="text"
            placeholder="Modules (comma separated)"
            value={formData.modules.join(', ')}
            onChange={(e) => setFormData({ ...formData, modules: e.target.value.split(',').map(m => m.trim()) })}
          />
          <input
            type="date"
            placeholder="Deadline"
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
          />
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option>Active</option>
            <option>Completed</option>
            <option>On Hold</option>
          </select>
          <button type="submit">Create Project</button>
        </form>
      )}

      <div className="projects-grid">
        {projects.map((project) => (
          <ProjectCard key={project._id} project={project} onClick={() => navigate(`/projects/${project._id}/tickets`)} />
        ))}
      </div>
    </div>
  );
}

function ProjectCard({ project, onClick }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get(`/projects/${project._id}/stats`);
        setStats(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, [project._id]);

  const progress = stats ? (stats.resolved / stats.total) * 100 : 0;

  return (
    <div className="project-card" onClick={onClick}>
      <div className="project-header">
        <h3>{project.name}</h3>
        <span className={`status-badge ${project.status.toLowerCase()}`}>{project.status}</span>
      </div>
      <p className="project-desc">{project.description}</p>
      <div className="project-progress">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <span>{stats ? `${stats.resolved}/${stats.total} resolved` : 'Loading...'}</span>
      </div>
      <div className="project-footer">
        <div className="members">
          {project.members.slice(0, 3).map((member, i) => (
            <div key={i} className="member-avatar">{member.name[0]}</div>
          ))}
          {project.members.length > 3 && <span>+{project.members.length - 3}</span>}
        </div>
        <div className="deadline">
          {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
        </div>
      </div>
    </div>
  );
}
