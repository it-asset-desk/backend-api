import { Request, Response, NextFunction } from 'express';
import { settingsService } from '../services/settings.service';

export class SettingsController {
  public get = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const settings = settingsService.getSettings();
      res.json(settings);
    } catch (err) {
      next(err);
    }
  };

  public save = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = settingsService.saveSettings(req.body);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  };
}

export const settingsController = new SettingsController();

