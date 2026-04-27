import { Router } from 'express';
import { Post } from '../models/Post';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const categories = await Post.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { name: 1 } },
    ]);

    res.json(categories);
  } catch (error) {
    next(error);
  }
});

export default router;
