import TaskCard from './TaskCard';

const colConfig = {
  todo:        { label: 'To Do',       dot: 'todo-dot' },
  in_progress: { label: 'In Progress', dot: 'progress-dot' },
  review:      { label: 'Review',      dot: 'review-dot' },
  done:        { label: 'Done',        dot: 'done-dot' }
};

export default function KanbanColumn({ status, tasks, onDrop, onDragStart, onTaskClick }) {
  const { label, dot } = colConfig[status];

  return (
    <div
      className="kanban-col"
      onDragOver={e => e.preventDefault()}
      onDrop={e => onDrop(e, status)}
    >
      <div className="col-header">
        <span className={`col-dot ${dot}`}></span>
        {label}
        <span className="col-count">{tasks.length}</span>
      </div>
      <div className="col-cards">
        {tasks.map(t => (
          <TaskCard key={t.id} task={t} onClick={onTaskClick} onDragStart={onDragStart} />
        ))}
      </div>
    </div>
  );
}