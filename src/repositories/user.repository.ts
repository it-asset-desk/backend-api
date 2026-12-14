import { db } from '../database/connection';
import { UserAccount, CreateUserInput, UpdateUserInput } from '../types';

export class UserRepository {
  public findAll(): Omit<UserAccount, 'password'>[] {
    const rows = db.prepare('SELECT id, username, name, role, created_at as createdAt FROM users ORDER BY id ASC').all();
    return rows as unknown as Omit<UserAccount, 'password'>[];
  }

  public findById(id: number): UserAccount | null {
    const row = db.prepare('SELECT id, username, password, name, role, created_at as createdAt FROM users WHERE id = ?').get(id);
    return (row as unknown as UserAccount) || null;
  }

  public findByUsername(username: string): UserAccount | null {
    const row = db.prepare('SELECT id, username, password, name, role, created_at as createdAt FROM users WHERE LOWER(username) = LOWER(?)').get(username.trim());
    return (row as unknown as UserAccount) || null;
  }

  public create(user: CreateUserInput): Omit<UserAccount, 'password'> {
    const stmt = db.prepare(`
      INSERT INTO users (username, password, name, role, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    const createdAt = new Date().toISOString();
    const info = stmt.run(
      user.username.trim().toLowerCase(),
      user.password,
      user.name.trim(),
      user.role || 'user',
      createdAt
    );

    const created = this.findById(Number(info.lastInsertRowid))!;
    const { password, ...safeUser } = created;
    return safeUser;
  }

  public update(id: number, updated: UpdateUserInput): Omit<UserAccount, 'password'> | null {
    const existing = this.findById(id);
    if (!existing) return null;

    if (updated.password) {
      db.prepare('UPDATE users SET name = ?, role = ?, password = ? WHERE id = ?').run(
        updated.name ? updated.name.trim() : existing.name,
        updated.role || existing.role,
        updated.password,
        id
      );
    } else {
      db.prepare('UPDATE users SET name = ?, role = ? WHERE id = ?').run(
        updated.name ? updated.name.trim() : existing.name,
        updated.role || existing.role,
        id
      );
    }

    const res = this.findById(id)!;
    const { password, ...safeUser } = res;
    return safeUser;
  }

  public delete(id: number): boolean {
    const info = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    return info.changes > 0;
  }

  public countAdmins(): number {
    const row = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as { count: number };
    return row.count;
  }

  public count(): number {
    const row = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
    return row.count;
  }
}

export const userRepository = new UserRepository();

