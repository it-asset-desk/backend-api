import { Request, Response, NextFunction } from 'express';
import { faultService } from '../services/fault.service';

export class FaultController {
  public getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const faults = faultService.getAllFaults();
      res.json(faults);
    } catch (err) {
      next(err);
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const fault = faultService.getFaultById(id);
      res.json(fault);
    } catch (err) {
      next(err);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const created = faultService.createFault(req.body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const updated = faultService.updateFault(id, req.body);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  };

  public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      faultService.deleteFault(id);
      res.json({ success: true, message: 'تم حذف تذكرة العطل بنجاح' });
    } catch (err) {
      next(err);
    }
  };
}

export const faultController = new FaultController();
