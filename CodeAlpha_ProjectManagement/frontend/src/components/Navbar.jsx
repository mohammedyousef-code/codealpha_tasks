import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { useNotifications } from '../hooks/useNotifications';
import NotificationDropdown from './NotificationDropdown';

export default function Navbar({ onNavigate }) {
  const dispatch = useDispatch();
  const user = useSelector(s => s.auth.user);
  const { notifications, unread_count } = useNotifications();
  const [showNotif, setShowNotif] = useState(false);

  const handleLogout = () => dispatch(logout());

  return (
    <nav className="navbar">
      <div className="nav-brand" onClick={() => onNavigate('projects')}>CodeAlpha PM</div>
      <div className="nav-links">
        <a onClick={() => onNavigate('projects')}>Projects</a>
        <div className="notif-wrapper">
          <button className="notif-btn" onClick={() => setShowNotif(v => !v)}>
            🔔 {unread_count > 0 && <span className="badge">{unread_count}</span>}
          </button>
          {showNotif && (
            <NotificationDropdown
              notifications={notifications}
              unread_count={unread_count}
              onClose={() => setShowNotif(false)}
            />
          )}
        </div>
        <span className="nav-user">{user?.name}</span>
        <a onClick={handleLogout}>Logout</a>
      </div>
    </nav>
  );
}