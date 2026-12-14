import { db } from '../database/connection';
import { AppSettings } from '../types';

export class SettingsRepository {
  public getSettings(): AppSettings {
    const rows = db.prepare('SELECT key, value FROM settings').all() as Array<{ key: string; value: string }>;
    const settings: AppSettings = {
      printerName: '',
      darkness: 22,
      speed: 3,
      headerTitle: 'DEVICE SERVICE TAG',
      technicianName: '',
    };

    for (const r of rows) {
      try {
        (settings as any)[r.key] = JSON.parse(r.value);
      } catch {
        (settings as any)[r.key] = r.value;
      }
    }
    return settings;
  }

  public saveSettings(settings: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };

    const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(updated)) {
      stmt.run(k, JSON.stringify(v));
    }

    return this.getSettings();
  }
}

export const settingsRepository = new SettingsRepository();

