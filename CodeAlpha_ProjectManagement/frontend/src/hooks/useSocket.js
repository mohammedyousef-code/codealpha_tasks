import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { taskCreatedSocket, taskUpdatedSocket, taskDeletedSocket } from '../store/tasksSlice';
import { addSocketNotification } from '../store/notificationsSlice';

let socket = null;

export const useSocket = (user) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('accessToken');
    socket = io('/', { auth: { token }, transports: ['websocket'] });

    socket.on('task_created', (data) => {
      dispatch(taskCreatedSocket(data));
    });
    socket.on('task_updated', (data) => {
      dispatch(taskUpdatedSocket(data));
    });
    socket.on('task_deleted', (data) => {
      dispatch(taskDeletedSocket(data));
    });
    socket.on('new_notification', (data) => {
      dispatch(addSocketNotification(data));
    });

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [user, dispatch]);

  return socket;
};

export const joinProject = (projectId) => {
  socket?.emit('join_project', projectId);
};

export const leaveProject = (projectId) => {
  socket?.emit('leave_project', projectId);
};