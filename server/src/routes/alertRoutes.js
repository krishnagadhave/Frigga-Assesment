import { Router } from 'express';
import { getPlatformStats, listAlerts } from '../controllers/alertController.js';

const router = Router();

router.get('/', listAlerts);
router.get('/stats', getPlatformStats);

export default router;
