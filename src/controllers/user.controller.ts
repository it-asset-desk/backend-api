import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';

export class UserController {
  public getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = userService.getAllUsers();
      res.json(users);
    } catch (err) {
      next(err);
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const user = userService.getUserById(id);
      res.json(user);
    } catch (err) {
      next(err);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const created = userService.createUser(req.body);
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const updated = userService.updateUser(id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  };

  public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(String(req.params.id), 10);
      userService.deleteUser(id);
      res.json({ success: true, message: 'تم حذف المستخدم بنجاح' });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  };
}

export const userController = new UserController();
