import { Router } from 'express';
import { deviceController } from '../controllers/device.controller';

const router = Router();

router.get('/', deviceController.getAll);
router.get('/tag/:tag', deviceController.getByTag);
router.get('/serial/:serial', deviceController.getBySerial);
router.get('/:id', deviceController.getById);
router.post('/', deviceController.create);
router.put('/:id', deviceController.update);
router.delete('/:id', deviceController.delete);

export const deviceRoutes = router;

