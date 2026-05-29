const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { commentSchema } = require('../validations/taskValidation');
const { notifyProjectMembers } = require('../socket/socketManager');

let io;
router.use((req, res, next) => { io = req.app.get('io'); next(); });

router.get('/:taskId', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT tc.*, u.name, u.avatar FROM task_comments tc
       JOIN users u ON u.id = tc.user_id
       WHERE tc.task_id = ? ORDER BY tc.created_at ASC`,
      [req.params.taskId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

router.post('/:taskId', auth, validate(commentSchema), async (req, res) => {
  try {
    const { content } = req.body;
    const [task] = await db.query('SELECT project_id, title FROM tasks WHERE id = ?', [req.params.taskId]);
    if (task.length === 0) return res.status(404).json({ message: 'Task not found.' });

    const [result] = await db.query(
      'INSERT INTO task_comments (task_id, user_id, content) VALUES (?, ?, ?)',
      [req.params.taskId, req.user.id, content]
    );
    const [comment] = await db.query(
      `SELECT tc.*, u.name, u.avatar FROM task_comments tc
       JOIN users u ON u.id = tc.user_id WHERE tc.id = ?`,
      [result.insertId]
    );

    await notifyProjectMembers(io, db, {
      projectId: task[0].project_id,
      excludeUserId: req.user.id,
      event: 'new_comment',
      data: { projectId: task[0].project_id, taskId: parseInt(req.params.taskId), comment: comment[0] },
      notification: {
        type: 'comment_added',
        message: `${req.user.name} commented on "${task[0].title}"`,
        entity_type: 'comment',
        entity_id: result.insertId
      }
    });

    res.status(201).json(comment[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const [comment] = await db.query('SELECT user_id FROM task_comments WHERE id = ?', [req.params.id]);
    if (comment.length === 0) return res.status(404).json({ message: 'Not found.' });
    if (comment[0].user_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized.' });
    await db.query('DELETE FROM task_comments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Comment deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;