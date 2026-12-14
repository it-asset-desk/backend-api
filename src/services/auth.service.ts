import { userRepository } from '../repositories/user.repository';
import { UserAccount } from '../types';

export class AuthService {
  public login(username: string, password: string): Omit<UserAccount, 'password'> {
    if (!username || !password) {
      throw new Error('اسم المستخدم وكلمة المرور مطلوبان.');
    }

    const user = userRepository.findByUsername(username);
    if (!user || user.password !== password) {
      throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة.');
    }

    const { password: _, ...safeUser } = user;
    return safeUser;
  }
}

export const authService = new AuthService();

