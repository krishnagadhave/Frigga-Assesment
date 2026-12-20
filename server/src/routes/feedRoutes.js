import { Router } from 'express';
import {
  createFeedPost,
  deleteFeedPost,
  listFeedPosts,
  toggleLikePost,
} from '../controllers/feedController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createFeedPostSchema } from '../utils/validators.js';

const router = Router();

router.get('/', optionalAuth, listFeedPosts);
router.post('/', requireAuth, validateBody(createFeedPostSchema), createFeedPost);
router.post('/:id/like', requireAuth, toggleLikePost);
router.delete('/:id', requireAuth, deleteFeedPost);

export default router;
