import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/projects').then(({ data }) => {
      setProjects(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="container"><p>Loading projects...</p></div>;

  return (
    <div className="container">
      <h1 className="page-title">My Projects</h1>

      {projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ color: '#6b7280' }}>No projects assigned to you yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {projects.map((project) => (
            <div
              key={project._id}
              className="card"
              onClick={() => navigate(`/projects/${project._id}/tickets`)}
              style={{ cursor: 'pointer', borderLeft: '4px solid #4f46e5' }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}
            >
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#111827', marginBottom: 8 }}>{project.name}</h3>
              <p style={{ color: '#6b7280', fontSize: 13, marginBottom: 12 }}>{project.description}</p>
              <p style={{ fontSize: 13, color: '#4f46e5', fontWeight: 600 }}>
                {project.members?.length || 0} members · Click to view tickets →
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
