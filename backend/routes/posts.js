const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/posts
 * @desc    Fetch public feed with efficient cursor-based pagination (newest first).
 *          Uses `limit + 1` lookahead to determine `hasMore` without extra skip overhead.
 */
router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const cursor = req.query.cursor;

    const query = {};
    if (cursor) {
      const cursorDate = new Date(cursor);
      if (!Number.isNaN(cursorDate.getTime())) {
        // Indexed range query avoids O(n) skip() degradation on large feeds
        query.createdAt = { $lt: cursorDate };
      }
    }

    // Fetch one extra document to know if more posts exist beyond this page
    const [results, totalPosts] = await Promise.all([
      Post.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .lean(),
      Post.countDocuments(),
    ]);

    const hasMore = results.length > limit;
    const posts = hasMore ? results.slice(0, limit) : results;
    const nextCursor =
      hasMore && posts.length > 0 ? posts[posts.length - 1].createdAt : null;

    return res.json({
      posts,
      pagination: {
        limit,
        totalPosts,
        hasMore,
        nextCursor,
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * @route   POST /api/posts
 * @desc    Create a new post (text, image, or both). Neither field is individually mandatory.
 */
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    const image = typeof req.body.image === 'string' ? req.body.image.trim() : '';

    if (!text && !image) {
      return res.status(400).json({
        message: 'Please provide post text, an image, or both.',
      });
    }

    const post = await Post.create({
      userId: req.user.id,
      username: req.user.username,
      text,
      image,
    });

    return res.status(201).json({
      message: 'Post created successfully.',
      post,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Invalid post data.';
      return res.status(400).json({ message: firstError });
    }
    return next(error);
  }
});

/**
 * @route   POST /api/posts/:id/like
 * @desc    Toggle like on a post and persist/remove the liker's username in `posts.likes`.
 */
router.post('/:id/like', authMiddleware, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const existingIndex = post.likes.findIndex(
      (like) => like.userId.toString() === req.user.id
    );

    if (existingIndex >= 0) {
      post.likes.splice(existingIndex, 1);
    } else {
      post.likes.push({
        userId: req.user.id,
        username: req.user.username,
      });
    }

    await post.save();

    return res.json({
      message: existingIndex >= 0 ? 'Post unliked.' : 'Post liked.',
      post,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * @route   POST /api/posts/:id/comment
 * @desc    Add a comment to a post and persist the commenter's username in `posts.comments`.
 */
router.post('/:id/comment', authMiddleware, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({ message: 'Comment text cannot be empty.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    post.comments.push({
      userId: req.user.id,
      username: req.user.username,
      text,
      createdAt: new Date(),
    });

    await post.save();

    return res.status(201).json({
      message: 'Comment added.',
      post,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * @route   DELETE /api/posts/:id
 * @desc    Allow a post author to delete their own post.
 */
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await post.deleteOne();
    return res.json({ message: 'Post deleted.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
