import { Router } from 'express';
import { FilterQuery } from 'mongoose';
import { Post, PostDocument } from '../models/Post';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const filter: FilterQuery<PostDocument> = {};

    if (typeof category === 'string' && category && category !== 'All') {
      filter.category = category;
    }

    if (typeof search === 'string' && search.trim()) {
      filter.$text = { $search: search.trim() };
    }

    const posts = await Post.find(filter).sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, excerpt, content, imageUrl, category, tags } = req.body;
    const normalizedTags = Array.isArray(tags)
      ? tags
      : String(tags || '')
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean);

    const post = await Post.create({
      title,
      excerpt,
      content,
      imageUrl,
      category,
      tags: normalizedTags,
    });

    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      res.status(404).json({ message: 'Post not found' });
      return;
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/like', async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true },
    );

    if (!post) {
      res.status(404).json({ message: 'Post not found' });
      return;
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/comments', async (req, res, next) => {
  try {
    const author = String(req.body.author || 'Anonymous').trim() || 'Anonymous';
    const body = String(req.body.body || '').trim();

    if (!body) {
      res.status(400).json({ message: 'Comment body is required' });
      return;
    }

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { author, body } } },
      { new: true, runValidators: true },
    );

    if (!post) {
      res.status(404).json({ message: 'Post not found' });
      return;
    }

    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
});

export default router;
