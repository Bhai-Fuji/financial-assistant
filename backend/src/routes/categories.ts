import { Router } from 'express';
import { CategoryController } from '../controllers/categoryController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.post('/', CategoryController.create);
router.get('/', CategoryController.getAll);
router.get('/limits', CategoryController.getWithLimits);
router.put('/:id', CategoryController.update);
router.delete('/:id', CategoryController.delete);

export default router;