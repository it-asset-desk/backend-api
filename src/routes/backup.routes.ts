import { Router } from 'express';
import { backupController } from '../controllers/backup.controller';

const router = Router();

router.get('/export', backupController.export);
router.post('/import', backupController.import);

export const backupRoutes = router;

