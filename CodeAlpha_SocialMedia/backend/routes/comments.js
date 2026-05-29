const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Get comments for a post
router.get('/:postId', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, u.name, u.username, u.avatar
       FROM comments c JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ? ORDER BY c.created_at ASC`,
      [req.params.postId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Add comment
router.post('/:postId', auth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || content.trim() === '')
      return res.status(400).json({ message: 'Comment cannot be empty.' });

    const [result] = await db.query(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
      [req.params.postId, req.user.id, content]
    );
    const [comment] = await db.query(
      `SELECT c.*, u.name, u.username, u.avatar
       FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?`,
      [result.insertId]
    );
    res.status(201).json(comment[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Delete comment
router.delete('/:id', auth, async (req, res) => {
  try {
    const [comment] = await db.query('SELECT user_id FROM comments WHERE id = ?', [req.params.id]);
    if (comment.length === 0) return res.status(404).json({ message: 'Comment not found.' });
    if (comment[0].user_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized.' });

    await db.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Comment deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;