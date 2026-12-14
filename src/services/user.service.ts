import { userRepository } from '../repositories/user.repository';
import { UserAccount, CreateUserInput, UpdateUserInput } from '../types';

export class UserService {
  public getAllUsers(): Omit<UserAccount, 'password'>[] {
    return userRepository.findAll();
  }

  public getUserById(id: number): Omit<UserAccount, 'password'> {
    const user = userRepository.findById(id);
    if (!user) {
      throw new Error(`المستخدم برقم (${id}) غير موجود.`);
    }
    const { password, ...safeUser } = user;
    return safeUser;
  }

  public createUser(input: CreateUserInput): Omit<UserAccount, 'password'> {
    if (!input.username || !input.password || !input.name) {
      throw new Error('يرجى ملء جميع الحقول المطلوبة (اسم المستخدم، كلمة المرور، الاسم الكامل).');
    }

    const exists = userRepository.findByUsername(input.username);
    if (exists) {
      throw new Error('اسم المستخدم موجود بالفعل، يرجى اختيار اسم آخر.');
    }

    return userRepository.create(input);
  }

  public updateUser(id: number, input: UpdateUserInput): Omit<UserAccount, 'password'> {
    const updated = userRepository.update(id, input);
    if (!updated) {
      throw new Error(`المستخدم برقم (${id}) غير موجود.`);
    }
    return updated;
  }

  public deleteUser(id: number): boolean {
    const user = userRepository.findById(id);
    if (!user) {
      throw new Error(`المستخدم برقم (${id}) غير موجود.`);
    }

    if (user.role === 'admin' && userRepository.countAdmins() <= 1) {
      throw new Error('لا يمكن حذف آخر مدير في النظام.');
    }

    return userRepository.delete(id);
  }
}

export const userService = new UserService();

