import { Request, Response, NextFunction } from 'express';
import { deviceService } from '../services/device.service';

export class DeviceController {
  public getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const devices = deviceService.getAllDevices(q);
      res.json(devices);
    } catch (err) {
      next(err);
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const device = deviceService.getDeviceById(id);
      res.json(device);
    } catch (err) {
      next(err);
    }
  };

  public getByTag = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tag = String(req.params.tag);
      const device = deviceService.getDeviceByTag(tag);
      if (!device) {
        res.status(404).json({ error: `الجهاز بالكود (${tag}) غير موجود.` });
        return;
      }
      res.json(device);
    } catch (err) {
      next(err);
    }
  };

  public getBySerial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const serial = String(req.params.serial);
      const device = deviceService.getDeviceBySerial(serial);
      if (!device) {
        res.status(404).json({ error: `الجهاز بالسيريال (${serial}) غير موجود.` });
        return;
      }
      res.json(device);
    } catch (err) {
      next(err);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const created = deviceService.createDevice(req.body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const updated = deviceService.updateDevice(id, req.body);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  };

  public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      deviceService.deleteDevice(id);
      res.json({ success: true, message: 'تم حذف الجهاز بنجاح' });
    } catch (err) {
      next(err);
    }
  };
}

export const deviceController = new DeviceController();
