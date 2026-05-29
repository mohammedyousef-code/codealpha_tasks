const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Get feed (posts from followed users + own)
router.get('/feed', auth, async (req, res) => {
  try {
    const [posts] = await db.query(
      `SELECT p.*, u.name, u.username, u.avatar,
        (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comments_count,
        (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) as liked
       FROM posts p JOIN users u ON p.user_id = u.id
       WHERE p.user_id = ? OR p.user_id IN (
         SELECT following_id FROM followers WHERE follower_id = ?
       )
       ORDER BY p.created_at DESC LIMIT 30`,
      [req.user.id, req.user.id, req.user.id]
    );
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get all posts (explore)
router.get('/explore', auth, async (req, res) => {
  try {
    const [posts] = await db.query(
      `SELECT p.*, u.name, u.username, u.avatar,
        (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comments_count,
        (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) as liked
       FROM posts p JOIN users u ON p.user_id = u.id
       ORDER BY p.created_at DESC LIMIT 50`,
      [req.user.id]
    );
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Create post
router.post('/', auth, async (req, res) => {
  try {
    const { content, image_url } = req.body;
    if (!content || content.trim() === '')
      return res.status(400).json({ message: 'Content is required.' });

    const [result] = await db.query(
      'INSERT INTO posts (user_id, content, image_url) VALUES (?, ?, ?)',
      [req.user.id, content, image_url || null]
    );
    res.status(201).json({ message: 'Post created.', post_id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Delete post
router.delete('/:id', auth, async (req, res) => {
  try {
    const [post] = await db.query('SELECT user_id FROM posts WHERE id = ?', [req.params.id]);
    if (post.length === 0) return res.status(404).json({ message: 'Post not found.' });
    if (post[0].user_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized.' });

    await db.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Post deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;