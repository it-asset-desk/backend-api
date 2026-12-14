import { Router } from 'express';
import { faultController } from '../controllers/fault.controller';

const router = Router();

router.get('/', faultController.getAll);
router.get('/:id', faultController.getById);
router.post('/', faultController.create);
router.put('/:id', faultController.update);
router.delete('/:id', faultController.delete);

export const faultRoutes = router;

