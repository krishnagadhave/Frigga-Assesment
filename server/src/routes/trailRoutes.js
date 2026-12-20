import { Router } from 'express';
import {
  getNearbyTrails,
  getTrailBySlugOrId,
  listTrails,
} from '../controllers/trailController.js';
import { optionalAuth } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { nearbyQuerySchema, trailListQuerySchema } from '../utils/validators.js';

const router = Router();

router.get('/', validateQuery(trailListQuerySchema), listTrails);
router.get('/nearby', validateQuery(nearbyQuerySchema), getNearbyTrails);
router.get('/:slugOrId', optionalAuth, getTrailBySlugOrId);

export default router;
