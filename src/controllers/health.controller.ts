import { Request, Response, NextFunction } from 'express';
import { backupService } from '../services/backup.service';

export class HealthController {
  public check = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = backupService.getStats();
      res.json({
        status: 'ok',
        engine: 'TypeScript / Node.js',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        stats,
      });
    } catch (err) {
      next(err);
    }
  };
}

export const healthController = new HealthController();

