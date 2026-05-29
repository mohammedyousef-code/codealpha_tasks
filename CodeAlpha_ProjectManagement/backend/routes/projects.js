const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { apiLimiter } = require('../middleware/rateLimiter');
const { createProjectSchema, updateProjectSchema, addMemberSchema } = require('../validations/projectValidation');
const { notifyProjectMembers } = require('../socket/socketManager');

let io;
router.use((req, res, next) => { io = req.app.get('io'); next(); });

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, u.name as owner_name,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as tasks_count,
        (SELECT COUNT(*) FROM project_members pm2 WHERE pm2.project_id = p.id) as members_count
       FROM projects p
       JOIN project_members pm ON pm.project_id = p.id
       JOIN users u ON u.id = p.owner_id
       WHERE pm.user_id = ?
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const [member] = await db.query(
      'SELECT id FROM project_members WHERE project_id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (member.length === 0) return res.status(403).json({ message: 'Access denied.' });

    const [project] = await db.query(
      `SELECT p.*, u.name as owner_name FROM projects p
       JOIN users u ON u.id = p.owner_id WHERE p.id = ?`,
      [req.params.id]
    );
    if (project.length === 0) return res.status(404).json({ message: 'Project not found.' });

    const [members] = await db.query(
      `SELECT u.id, u.name, u.email, u.avatar, pm.role
       FROM project_members pm JOIN users u ON u.id = pm.user_id
       WHERE pm.project_id = ?`,
      [req.params.id]
    );
    res.json({ ...project[0], members });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.post('/', auth, apiLimiter, validate(createProjectSchema), async (req, res) => {
  try {
    const { name, description, color } = req.body;
    const [result] = await db.query(
      'INSERT INTO projects (name, description, owner_id, color) VALUES (?, ?, ?, ?)',
      [name, description || null, req.user.id, color || '#e5c100']
    );
    await db.query(
      'INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)',
      [result.insertId, req.user.id, 'owner']
    );
    res.status(201).json({ message: 'Project created.', project_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.put('/:id', auth, validate(updateProjectSchema), async (req, res) => {
  try {
    const [project] = await db.query('SELECT owner_id FROM projects WHERE id = ?', [req.params.id]);
    if (project.length === 0) return res.status(404).json({ message: 'Project not found.' });
    if (project[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Only owner can edit.' });
    const { name, description, color } = req.body;
    await db.query('UPDATE projects SET name=?, description=?, color=? WHERE id=?',
      [name, description, color, req.params.id]);
    res.json({ message: 'Project updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const [project] = await db.query('SELECT owner_id FROM projects WHERE id = ?', [req.params.id]);
    if (project.length === 0) return res.status(404).json({ message: 'Not found.' });
    if (project[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Only owner can delete.' });
    await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.post('/:id/members', auth, validate(addMemberSchema), async (req, res) => {
  try {
    const { user_id } = req.body;
    const [project] = await db.query('SELECT owner_id, name FROM projects WHERE id = ?', [req.params.id]);
    if (project[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Only owner can add members.' });

    await db.query('INSERT IGNORE INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)',
      [req.params.id, user_id, 'member']);

    await notifyProjectMembers(io, db, {
      projectId: req.params.id,
      excludeUserId: req.user.id,
      event: 'member_joined',
      data: { projectId: req.params.id, userId: user_id },
      notification: {
        type: 'member_joined',
        message: `${req.user.name} added a new member to "${project[0].name}"`,
        entity_type: 'project',
        entity_id: parseInt(req.params.id)
      }
    });

    res.json({ message: 'Member added.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    const [project] = await db.query('SELECT owner_id FROM projects WHERE id = ?', [req.params.id]);
    if (project[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Only owner can remove members.' });
    await db.query('DELETE FROM project_members WHERE project_id = ? AND user_id = ?',
      [req.params.id, req.params.userId]);
    res.json({ message: 'Member removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;