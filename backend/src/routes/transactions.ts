import { Router } from 'express';
import { TransactionController } from '../controllers/transactionController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.post('/', TransactionController.create);
router.get('/', TransactionController.getAll);
router.get('/income-stats', TransactionController.getIncomeStats);
router.put('/:id', TransactionController.update);
router.delete('/:id', TransactionController.delete);

export default router;