import { useDispatch } from 'react-redux';
import { markOneRead, markAllRead, deleteNotification } from '../store/notificationsSlice';

const typeIcon = { task_created: '📋', task_assigned: '👤', comment_added: '💬', member_joined: '🤝' };

export default function NotificationDropdown({ notifications, unread_count, onClose }) {
  const dispatch = useDispatch();

  return (
    <div className="notif-dropdown">
      <div className="notif-header">
        <span>Notifications {unread_count > 0 && <span className="badge">{unread_count}</span>}</span>
        {unread_count > 0 && (
          <button onClick={() => dispatch(markAllRead())}>Mark all read</button>
        )}
      </div>
      <div className="notif-list">
        {notifications.length === 0 && <p className="notif-empty">No notifications.</p>}
        {notifications.map(n => (
          <div key={n.id} className={`notif-item ${!n.is_read ? 'unread' : ''}`}>
            <span className="notif-icon">{typeIcon[n.type] || '🔔'}</span>
            <div className="notif-body" onClick={() => !n.is_read && dispatch(markOneRead(n.id))}>
              <p>{n.message}</p>
              <span>{new Date(n.created_at).toLocaleDateString()}</span>
            </div>
            <button onClick={() => dispatch(deleteNotification(n.id))}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}