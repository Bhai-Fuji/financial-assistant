import { Router } from 'express';
import { AccountController } from '../controllers/accountController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.post('/', AccountController.create);
router.get('/', AccountController.getAll);
router.put('/:id', AccountController.update);
router.delete('/:id', AccountController.delete);

export default router;