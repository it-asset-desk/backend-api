import { Request, Response, NextFunction } from 'express';
import { backupService } from '../services/backup.service';

export class BackupController {
  public export = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = backupService.exportData();
      const filename = `backup_inventory_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.send(JSON.stringify(data, null, 2));
    } catch (err) {
      next(err);
    }
  };

  public import = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.body) {
        res.status(400).json({ error: 'لم يتم إرسال أي بيانات للاستيراد' });
        return;
      }
      const stats = backupService.importData(req.body);
      res.json({ success: true, message: 'تم استيراد النسخة الاحتياطية بنجاح', stats });
    } catch (err) {
      next(err);
    }
  };
}

export const backupController = new BackupController();

