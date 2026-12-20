import { Router } from 'express';
import { getPlatformStats, listAlerts } from '../controllers/alertController.js';
import { validateQuery } from '../middleware/validate.js';
import { alertListQuerySchema } from '../utils/validators.js';

const router = Router();

router.get('/', validateQuery(alertListQuerySchema), listAlerts);
router.get('/stats', getPlatformStats);

export default router;
