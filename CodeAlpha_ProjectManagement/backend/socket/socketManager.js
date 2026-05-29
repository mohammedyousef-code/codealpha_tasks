const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

module.exports = (io) => {
  // Auth middleware for socket
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;

    // Personal room for targeted notifications
    socket.join(`user_${userId}`);

    // Join project room (verify membership)
    socket.on('join_project', async (projectId) => {
      try {
        const [rows] = await db.query(
          'SELECT id FROM project_members WHERE project_id = ? AND user_id = ?',
          [projectId, userId]
        );
        if (rows.length > 0) {
          socket.join(`project_${projectId}`);
          socket.to(`project_${projectId}`).emit('user_joined_project', {
            projectId,
            user: { id: userId, name: socket.user.name }
          });
        }
      } catch {}
    });

    socket.on('leave_project', (projectId) => {
      socket.leave(`project_${projectId}`);
    });

    socket.on('disconnect', () => {});
  });
};

// Helper to emit to project members and send notifications
async function notifyProjectMembers(io, db, { projectId, excludeUserId, event, data, notification }) {
  try {
    // Emit real-time event to project room
    io.to(`project_${projectId}`).emit(event, data);

    if (!notification) return;

    // Get all project members except the actor
    const [members] = await db.query(
      'SELECT user_id FROM project_members WHERE project_id = ? AND user_id != ?',
      [projectId, excludeUserId]
    );

    // Store notification and emit to each member's personal room
    for (const member of members) {
      await db.query(
        `INSERT INTO notifications (user_id, type, message, entity_type, entity_id, project_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [member.user_id, notification.type, notification.message,
         notification.entity_type, notification.entity_id, projectId]
      );
      io.to(`user_${member.user_id}`).emit('new_notification', {
        type: notification.type,
        message: notification.message,
        project_id: projectId
      });
    }
  } catch (err) {
    console.error('notifyProjectMembers error:', err.message);
  }
}

module.exports.notifyProjectMembers = notifyProjectMembers;