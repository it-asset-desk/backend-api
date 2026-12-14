import { DatabaseSync } from 'node:sqlite';
import { config } from '../config';

class DatabaseConnection {
  private static instance: DatabaseSync | null = null;

  public static getInstance(): DatabaseSync {
    if (!DatabaseConnection.instance) {
      const instance = new DatabaseSync(config.dbPath);
      instance.exec('PRAGMA journal_mode = WAL;');
      instance.exec('PRAGMA busy_timeout = 5000;');
      DatabaseConnection.instance = instance;
    }
    return DatabaseConnection.instance;
  }
}

export const db = DatabaseConnection.getInstance();

