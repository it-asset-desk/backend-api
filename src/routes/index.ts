import { Router } from 'express';
import { deviceRoutes } from './device.routes';
import { faultRoutes } from './fault.routes';
import { userRoutes } from './user.routes';
import { settingsRoutes } from './settings.routes';
import { backupRoutes } from './backup.routes';
import { healthController } from '../controllers/health.controller';

const apiRouter = Router();

apiRouter.get('/health', healthController.check);
apiRouter.use('/devices', deviceRoutes);
apiRouter.use('/faults', faultRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/settings', settingsRoutes);
apiRouter.use('/backup', backupRoutes);

export { apiRouter };

