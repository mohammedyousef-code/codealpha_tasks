import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjects, createProject, deleteProject, fetchAllUsers } from '../store/projectsSlice';
import Modal from '../components/Modal';

export default function ProjectsPage({ onOpenBoard }) {
  const dispatch = useDispatch();
  const { list, loading } = useSelector(s => s.projects);
  const user = useSelector(s => s.auth.user);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#e5c100' });

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchAllUsers());
  }, [dispatch]);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    await dispatch(createProject(form));
    setShowModal(false);
    setForm({ name: '', description: '', color: '#e5c100' });
    dispatch(fetchProjects());
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (confirm('Delete this project?')) {
      await dispatch(deleteProject(id));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>My Projects</h2>
        <button onClick={() => setShowModal(true)}>+ New Project</button>
      </div>

      {loading && <p className="loading">Loading...</p>}

      <div className="projects-grid">
        {list.map(p => (
          <div key={p.id} className="project-card" style={{ borderTop: `4px solid ${p.color}` }}
            onClick={() => onOpenBoard(p.id, p.name)}>
            <div className="project-card-header">
              <h3>{p.name}</h3>
              {p.owner_id === user?.id && (
                <button className="delete-btn" onClick={(e) => handleDelete(e, p.id)}>🗑</button>
              )}
            </div>
            <p className="project-desc">{p.description || 'No description.'}</p>
            <div className="project-stats">
              <span>📋 {p.tasks_count} tasks</span>
              <span>👥 {p.members_count} members</span>
            </div>
          </div>
        ))}
        {!loading && list.length === 0 && <p className="empty">No projects yet. Create your first!</p>}
      </div>

      <Modal show={showModal} onClose={() => setShowModal(false)} title="New Project">
        <input name="name" placeholder="Project name" value={form.name} onChange={handle} />
        <textarea name="description" placeholder="Description (optional)" value={form.description} onChange={handle} />
        <label>Color</label>
        <input name="color" type="color" value={form.color} onChange={handle} />
        <div className="modal-actions">
          <button onClick={handleCreate}>Create</button>
          <button className="cancel" onClick={() => setShowModal(false)}>Cancel</button>
        </div>
      </Modal>
    </div>
  );
}