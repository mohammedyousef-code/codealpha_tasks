const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Toggle like
router.post('/:postId', auth, async (req, res) => {
  try {
    const [existing] = await db.query(
      'SELECT id FROM likes WHERE post_id = ? AND user_id = ?',
      [req.params.postId, req.user.id]
    );

    if (existing.length > 0) {
      await db.query('DELETE FROM likes WHERE post_id = ? AND user_id = ?', [req.params.postId, req.user.id]);
      const [count] = await db.query('SELECT COUNT(*) as total FROM likes WHERE post_id = ?', [req.params.postId]);
      res.json({ liked: false, likes_count: count[0].total });
    } else {
      await db.query('INSERT INTO likes (post_id, user_id) VALUES (?, ?)', [req.params.postId, req.user.id]);
      const [count] = await db.query('SELECT COUNT(*) as total FROM likes WHERE post_id = ?', [req.params.postId]);
      res.json({ liked: true, likes_count: count[0].total });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;