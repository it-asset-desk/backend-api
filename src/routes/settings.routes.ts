import { Router } from 'express';
import { settingsController } from '../controllers/settings.controller';

const router = Router();

router.get('/', settingsController.get);
router.post('/', settingsController.save);

export const settingsRoutes = router;

