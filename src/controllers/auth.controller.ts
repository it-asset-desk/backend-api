import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';

export class AuthController {
  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { username, password } = req.body || {};
      const user = authService.login(username, password);
      res.json(user);
    } catch (err) {
      res.status(401).json({ error: (err as Error).message });
    }
  };
}

export const authController = new AuthController();

