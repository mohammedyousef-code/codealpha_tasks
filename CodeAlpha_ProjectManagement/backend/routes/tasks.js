const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createTaskSchema, updateTaskSchema, patchStatusSchema, commentSchema } = require('../validations/taskValidation');
const { notifyProjectMembers } = require('../socket/socketManager');

let io;
router.use((req, res, next) => { io = req.app.get('io'); next(); });

router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const [member] = await db.query(
      'SELECT id FROM project_members WHERE project_id = ? AND user_id = ?',
      [req.params.projectId, req.user.id]
    );
    if (member.length === 0) return res.status(403).json({ message: 'Access denied.' });

    const [tasks] = await db.query(
      `SELECT t.*, u.name as assigned_name, u.avatar as assigned_avatar,
        c.name as creator_name,
        (SELECT COUNT(*) FROM task_comments tc WHERE tc.task_id = t.id) as comments_count
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       LEFT JOIN users c ON c.id = t.created_by
       WHERE t.project_id = ?
       ORDER BY t.created_at DESC`,
      [req.params.projectId]
    );
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const [tasks] = await db.query(
      `SELECT t.*, u.name as assigned_name, u.avatar as assigned_avatar, c.name as creator_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       LEFT JOIN users c ON c.id = t.created_by
       WHERE t.id = ?`,
      [req.params.id]
    );
    if (tasks.length === 0) return res.status(404).json({ message: 'Task not found.' });
    res.json(tasks[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.post('/', auth, validate(createTaskSchema), async (req, res) => {
  try {
    const { project_id, title, description, status, priority, assigned_to, due_date } = req.body;
    const [member] = await db.query(
      'SELECT id FROM project_members WHERE project_id = ? AND user_id = ?',
      [project_id, req.user.id]
    );
    if (member.length === 0) return res.status(403).json({ message: 'Access denied.' });

    const [result] = await db.query(
      `INSERT INTO tasks (project_id, title, description, status, priority, assigned_to, due_date, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [project_id, title, description || null, status || 'todo', priority || 'medium',
       assigned_to || null, due_date || null, req.user.id]
    );
    const taskId = result.insertId;

    // Notify: task created
    await notifyProjectMembers(io, db, {
      projectId: project_id,
      excludeUserId: req.user.id,
      event: 'task_created',
      data: { projectId: project_id, taskId, title },
      notification: {
        type: 'task_created',
        message: `${req.user.name} created a new task: "${title}"`,
        entity_type: 'task',
        entity_id: taskId
      }
    });

    // Notify: task assigned (if assigned to someone else)
    if (assigned_to && assigned_to !== req.user.id) {
      await db.query(
        `INSERT INTO notifications (user_id, type, message, entity_type, entity_id, project_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [assigned_to, 'task_assigned',
         `${req.user.name} assigned you to the task: "${title}"`,
         'task', taskId, project_id]
      );
      io.to(`user_${assigned_to}`).emit('new_notification', {
        type: 'task_assigned',
        message: `${req.user.name} assigned you to: "${title}"`,
        project_id
      });
    }

    res.status(201).json({ message: 'Task created.', task_id: taskId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.put('/:id', auth, validate(updateTaskSchema), async (req, res) => {
  try {
    const { title, description, status, priority, assigned_to, due_date } = req.body;
    const [oldTask] = await db.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (oldTask.length === 0) return res.status(404).json({ message: 'Task not found.' });

    await db.query(
      `UPDATE tasks SET title=?, description=?, status=?, priority=?, assigned_to=?, due_date=? WHERE id=?`,
      [title, description, status, priority, assigned_to || null, due_date || null, req.params.id]
    );

    const task = oldTask[0];
    await notifyProjectMembers(io, db, {
      projectId: task.project_id,
      excludeUserId: req.user.id,
      event: 'task_updated',
      data: { projectId: task.project_id, taskId: parseInt(req.params.id), title, status },
      notification: null
    });

    // Notify new assignee
    if (assigned_to && assigned_to !== task.assigned_to && assigned_to !== req.user.id) {
      await db.query(
        `INSERT INTO notifications (user_id, type, message, entity_type, entity_id, project_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [assigned_to, 'task_assigned',
         `${req.user.name} assigned you to: "${title}"`,
         'task', req.params.id, task.project_id]
      );
      io.to(`user_${assigned_to}`).emit('new_notification', {
        type: 'task_assigned',
        message: `${req.user.name} assigned you to: "${title}"`,
        project_id: task.project_id
      });
    }

    res.json({ message: 'Task updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.patch('/:id/status', auth, validate(patchStatusSchema), async (req, res) => {
  try {
    const { status } = req.body;
    const [task] = await db.query('SELECT project_id, title FROM tasks WHERE id = ?', [req.params.id]);
    if (task.length === 0) return res.status(404).json({ message: 'Task not found.' });

    await db.query('UPDATE tasks SET status=? WHERE id=?', [status, req.params.id]);

    io.to(`project_${task[0].project_id}`).emit('task_updated', {
      projectId: task[0].project_id,
      taskId: parseInt(req.params.id),
      status
    });

    res.json({ message: 'Status updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const [task] = await db.query('SELECT project_id FROM tasks WHERE id = ?', [req.params.id]);
    if (task.length === 0) return res.status(404).json({ message: 'Not found.' });
    await db.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    io.to(`project_${task[0].project_id}`).emit('task_deleted', {
      projectId: task[0].project_id,
      taskId: parseInt(req.params.id)
    });
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;