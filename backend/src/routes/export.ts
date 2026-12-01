import { Router } from 'express';
import { ExportController } from '../controllers/exportController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.post('/report', ExportController.generateReport);

export default router;