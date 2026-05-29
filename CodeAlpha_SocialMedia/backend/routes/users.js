const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Get user profile by username
router.get('/:username', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, username, bio, avatar, created_at FROM users WHERE username = ?',
      [req.params.username]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    const user = rows[0];

    const [posts] = await db.query(
      'SELECT COUNT(*) as count FROM posts WHERE user_id = ?', [user.id]
    );
    const [followers] = await db.query(
      'SELECT COUNT(*) as count FROM followers WHERE following_id = ?', [user.id]
    );
    const [following] = await db.query(
      'SELECT COUNT(*) as count FROM followers WHERE follower_id = ?', [user.id]
    );
    const [isFollowing] = await db.query(
      'SELECT id FROM followers WHERE follower_id = ? AND following_id = ?',
      [req.user.id, user.id]
    );

    res.json({
      ...user,
      posts_count: posts[0].count,
      followers_count: followers[0].count,
      following_count: following[0].count,
      is_following: isFollowing.length > 0
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get user posts
router.get('/:username/posts', auth, async (req, res) => {
  try {
    const [user] = await db.query('SELECT id FROM users WHERE username = ?', [req.params.username]);
    if (user.length === 0) return res.status(404).json({ message: 'User not found.' });

    const [posts] = await db.query(
      `SELECT p.*, u.name, u.username, u.avatar,
        (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comments_count,
        (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) as liked
       FROM posts p JOIN users u ON p.user_id = u.id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC`,
      [req.user.id, user[0].id]
    );
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Follow / Unfollow
router.post('/:id/follow', auth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (parseInt(targetId) === req.user.id)
      return res.status(400).json({ message: 'You cannot follow yourself.' });

    const [existing] = await db.query(
      'SELECT id FROM followers WHERE follower_id = ? AND following_id = ?',
      [req.user.id, targetId]
    );

    if (existing.length > 0) {
      await db.query('DELETE FROM followers WHERE follower_id = ? AND following_id = ?', [req.user.id, targetId]);
      res.json({ message: 'Unfollowed.', following: false });
    } else {
      await db.query('INSERT INTO followers (follower_id, following_id) VALUES (?, ?)', [req.user.id, targetId]);
      res.json({ message: 'Followed.', following: true });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Search users
router.get('/search/query', auth, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const [rows] = await db.query(
      'SELECT id, name, username, avatar FROM users WHERE name LIKE ? OR username LIKE ? LIMIT 10',
      [`%${q}%`, `%${q}%`]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;