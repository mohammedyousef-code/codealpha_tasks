const priority = { low: '🟢', medium: '🟡', high: '🔴' };

export default function TaskCard({ task, onClick, onDragStart }) {
  const due = task.due_date
    ? new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onClick={() => onClick(task.id)}
    >
      <div className="task-card-header">
        <span>{priority[task.priority]}</span>
        <span className="task-title">{task.title}</span>
      </div>
      {task.description && (
        <p className="task-desc-preview">
          {task.description.substring(0, 60)}{task.description.length > 60 ? '...' : ''}
        </p>
      )}
      <div className="task-card-footer">
        {due && <span className="due">{due}</span>}
        <span className="comment-count">💬 {task.comments_count}</span>
        {task.assigned_avatar && (
          <img src={task.assigned_avatar} className="avatar-xs" title={task.assigned_name} alt="" />
        )}
      </div>
    </div>
  );
}