import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications } from '../store/notificationsSlice';

export const useNotifications = () => {
  const dispatch = useDispatch();
  const { list, unread_count } = useSelector(s => s.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
    const interval = setInterval(() => dispatch(fetchNotifications()), 60000);
    return () => clearInterval(interval);
  }, [dispatch]);

  return { notifications: list, unread_count };
};