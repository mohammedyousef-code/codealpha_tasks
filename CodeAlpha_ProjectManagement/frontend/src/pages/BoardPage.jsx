import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTasks, createTask, updateTaskStatus, deleteTask } from '../store/tasksSlice';
import { joinProject, leaveProject } from '../hooks/useSocket';
import KanbanColumn from '../components/KanbanColumn';
import Modal from '../components/Modal';
import api from '../api/axiosInstance';

const STATUSES = ['todo', 'in_progress', 'review', 'done'];

export default function BoardPage({ projectId, projectName, onBack }) {
  const dispatch = useDispatch();
  const { list: tasks, loading } = useSelector(s => s.tasks);
  const allUsers = useSelector(s => s.projects.allUsers);
  const user = useSelector(s => s.auth.user);

  const [project, setProject] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentInput, setCommentInput] = useState('');
  const [memberToAdd, setMemberToAdd] = useState('');
  const draggedId = useRef(null);

  const [taskForm, setTaskForm] = useState({
    title: '', description: '', priority: 'medium',
    status: 'todo', assigned_to: '', due_date: ''
  });

  useEffect(() => {
    if (!projectId) return;
    joinProject(projectId);
    dispatch(fetchTasks(projectId));
    loadProject();
    return () => leaveProject(projectId);
  }, [projectId]);

  const loadProject = async () => {
    try {
      const { data } = await api.get(`/projects/${projectId}`);
      setProject(data);
    } catch {}
  };

  const handleDragStart = (e, taskId) => { draggedId.current = taskId; };
  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    if (!draggedId.current) return;
    await dispatch(updateTaskStatus({ id: draggedId.current, status: newStatus }));
    draggedId.current = null;
  };

  const handleTaskClick = async (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    setSelectedTask(task);
    setShowDetailModal(true);
    try {
      const { data } = await api.get(`/comments/${taskId}`);
      setComments(data);
    } catch {}
  };

  const handleCreateTask = async () => {
    if (!taskForm.title.trim()) return;
    await dispatch(createTask({ ...taskForm, project_id: projectId, assigned_to: taskForm.assigned_to || null }));
    setShowTaskModal(false);
    setTaskForm({ title: '', description: '', priority: 'medium', status: 'todo', assigned_to: '', due_date: '' });
    dispatch(fetchTasks(projectId));
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    await dispatch(deleteTask(taskId));
    setShowDetailModal(false);
  };

  const handleQuickStatus = async (taskId, status) => {
    await dispatch(updateTaskStatus({ id: taskId, status }));
    setSelectedTask(prev => ({ ...prev, status }));
  };

  const handleAddComment = async () => {
    if (!commentInput.trim()) return;
    try {
      const { data } = await api.post(`/comments/${selectedTask.id}`, { content: commentInput });
      setComments(prev => [...prev, data]);
      setCommentInput('');
    } catch {}
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch {}
  };

  const handleAddMember = async () => {
    if (!memberToAdd) return;
    try {
      await api.post(`/projects/${projectId}/members`, { user_id: parseInt(memberToAdd) });
      setMemberToAdd('');
      loadProject();
    } catch {}
  };

  const nonMembers = project
    ? allUsers.filter(u => !project.members?.find(m => m.id === u.id))
    : [];

  const priorityIcon = { low: '🟢', medium: '🟡', high: '🔴' };

  return (
    <div className="page">
      <div className="board-header">
        <button className="back-btn" onClick={onBack}>← Projects</button>
        <h2>{projectName}</h2>
        <div className="board-header-actions">
          <button onClick={() => setShowTaskModal(true)}>+ Add Task</button>
          <button className="secondary" onClick={() => { loadProject(); setShowMembersModal(true); }}>Members</button>
        </div>
      </div>

      {loading && <p className="loading">Loading board...</p>}

      <div className="kanban">
        {STATUSES.map(status => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter(t => t.status === status)}
            onDrop={handleDrop}
            onDragStart={handleDragStart}
            onTaskClick={handleTaskClick}
          />
        ))}
      </div>

      {/* Create Task Modal */}
      <Modal show={showTaskModal} onClose={() => setShowTaskModal(false)} title="New Task">
        <input placeholder="Task title" value={taskForm.title}
          onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} />
        <textarea placeholder="Description (optional)" value={taskForm.description}
          onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
        <select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
          <option value="low">🟢 Low Priority</option>
          <option value="medium">🟡 Medium Priority</option>
          <option value="high">🔴 High Priority</option>
        </select>
        <select value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
        <select value={taskForm.assigned_to} onChange={e => setTaskForm({ ...taskForm, assigned_to: e.target.value })}>
          <option value="">Unassigned</option>
          {project?.members?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <input type="date" value={taskForm.due_date}
          onChange={e => setTaskForm({ ...taskForm, due_date: e.target.value })} />
        <div className="modal-actions">
          <button onClick={handleCreateTask}>Create</button>
          <button className="cancel" onClick={() => setShowTaskModal(false)}>Cancel</button>
        </div>
      </Modal>

      {/* Task Detail Modal */}
      <Modal show={showDetailModal} onClose={() => setShowDetailModal(false)} title={selectedTask?.title || ''}>
        {selectedTask && (
          <div className="task-detail">
            <div className="task-meta">
              <span className={`status-badge ${selectedTask.status}`}>
                {selectedTask.status.replace('_', ' ')}
              </span>
              <span>{priorityIcon[selectedTask.priority]} {selectedTask.priority}</span>
              {selectedTask.assigned_name && <span>👤 {selectedTask.assigned_name}</span>}
              {selectedTask.due_date && (
                <span>📅 {new Date(selectedTask.due_date).toLocaleDateString()}</span>
              )}
            </div>
            {selectedTask.description && <p className="task-full-desc">{selectedTask.description}</p>}
            <div className="task-edit-status">
              <label>Move to:</label>
              <select value={selectedTask.status}
                onChange={e => handleQuickStatus(selectedTask.id, e.target.value)}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="comments-section">
              <h4>Comments ({comments.length})</h4>
              <div className="comments-list">
                {comments.length === 0 && <p className="empty">No comments yet.</p>}
                {comments.map(c => (
                  <div key={c.id} className="comment">
                    <img src={c.avatar || 'https://i.pravatar.cc/30'} className="avatar-sm" alt="" />
                    <div className="comment-body">
                      <strong>{c.name}</strong>
                      <p>{c.content}</p>
                    </div>
                    {user?.id === c.user_id && (
                      <button onClick={() => handleDeleteComment(c.id)}>×</button>
                    )}
                  </div>
                ))}
              </div>
              <div className="comment-input">
                <input placeholder="Write a comment..." value={commentInput}
                  onChange={e => setCommentInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddComment()} />
                <button onClick={handleAddComment}>Send</button>
              </div>
            </div>
            <button className="delete-btn" onClick={() => handleDeleteTask(selectedTask.id)}>
              Delete Task
            </button>
          </div>
        )}
      </Modal>

      {/* Members Modal */}
      <Modal show={showMembersModal} onClose={() => setShowMembersModal(false)} title="Project Members">
        <div className="members-list">
          {project?.members?.map(m => (
            <div key={m.id} className="member-item">
              <img src={m.avatar || 'https://i.pravatar.cc/30'} className="avatar-sm" alt="" />
              <span>{m.name}</span>
              <span className={`role-badge ${m.role}`}>{m.role}</span>
            </div>
          ))}
        </div>
        {nonMembers.length > 0 && (
          <div className="add-member-section">
            <select value={memberToAdd} onChange={e => setMemberToAdd(e.target.value)}>
              <option value="">Select user to add...</option>
              {nonMembers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <button onClick={handleAddMember}>Add</button>
          </div>
        )}
      </Modal>
    </div>
  );
}