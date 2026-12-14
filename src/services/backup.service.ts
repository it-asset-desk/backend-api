import fs from 'fs';
import path from 'path';
import { db } from '../database/connection';
import { deviceRepository } from '../repositories/device.repository';
import { faultRepository } from '../repositories/fault.repository';
import { userRepository } from '../repositories/user.repository';
import { settingsRepository } from '../repositories/settings.repository';
import { BackupPayload, DatabaseStats } from '../types';
import { config, getLiveBackupSettings } from '../config';

export class BackupService {
  public exportData(): BackupPayload {
    return {
      exportDate: new Date().toISOString(),
      version: '1.0.0',
      devices: deviceRepository.findAll(),
      faults: faultRepository.findAll(),
      users: userRepository.findAll(),
      settings: settingsRepository.getSettings(),
    };
  }

  public importData(payload: Partial<BackupPayload>): DatabaseStats {
    if (payload.devices && Array.isArray(payload.devices)) {
      for (const d of payload.devices) {
        const exists = (d.tag_code && deviceRepository.findByTag(d.tag_code)) ||
                       (d.serial_number && deviceRepository.findBySerial(d.serial_number));
        if (!exists) {
          deviceRepository.create(d);
        }
      }
    }

    if (payload.faults && Array.isArray(payload.faults)) {
      for (const f of payload.faults) {
        faultRepository.create(f);
      }
    }

    if (payload.users && Array.isArray(payload.users)) {
      for (const u of payload.users) {
        if (!userRepository.findByUsername(u.username)) {
          try {
            userRepository.create({
              username: u.username,
              password: (u as any).password || '123',
              name: u.name,
              role: u.role,
            });
          } catch {}
        }
      }
    }

    if (payload.settings) {
      settingsRepository.saveSettings(payload.settings);
    }

    return this.getStats();
  }

  public getStats(): DatabaseStats {
    return {
      devicesCount: deviceRepository.count(),
      faultsCount: faultRepository.count(),
      pendingFaultsCount: faultRepository.pendingCount(),
      usersCount: userRepository.count(),
      dbPath: config.dbPath,
    };
  }

  /**
   * Creates a daily snapshot copy of inventory.db inside all configured backup directories
   * (backupDir + extraBackupDirs from server-config.json) and keeps the latest N daily backups.
   */
  public ensureDailyFileBackup(): string[] {
    const createdPaths: string[] = [];
    if (!fs.existsSync(config.dbPath)) return createdPaths;

    const { backupDirs, maxBackups } = getLiveBackupSettings();
    const today = new Date().toISOString().slice(0, 10);
    const backupFileName = `inventory_${today}.db`;

    // Flush WAL into main DB file once before copying for a clean consistent backup
    try {
      db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    } catch {}

    for (const dir of backupDirs) {
      try {
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        const backupPath = path.join(dir, backupFileName);
        if (!fs.existsSync(backupPath)) {
          fs.copyFileSync(config.dbPath, backupPath);
          console.log(`[AutoBackup] تم إنشاء نسخة احتياطية يومية: ${backupPath}`);
          this.pruneOldBackups(dir, maxBackups);
        }
        createdPaths.push(backupPath);
      } catch (err) {
        console.error(`[AutoBackup] فشل إنشاء النسخة الاحتياطية في (${dir}):`, err);
      }
    }

    return createdPaths;
  }

  private pruneOldBackups(targetDir: string, maxBackups: number): void {
    try {
      const files = fs
        .readdirSync(targetDir)
        .filter(f => /^inventory_\d{4}-\d{2}-\d{2}\.db$/.test(f))
        .sort(); // oldest first

      while (files.length > maxBackups) {
        const oldest = files.shift();
        if (oldest) {
          fs.unlinkSync(path.join(targetDir, oldest));
        }
      }
    } catch (err) {
      console.error(`[AutoBackup] تعذر تنظيف النسخ القديمة في (${targetDir}):`, err);
    }
  }

  public scheduleAutoBackup(): void {
    // Ensure today's backup exists immediately on startup
    this.ensureDailyFileBackup();
    // Check every 6 hours for new day rollover
    const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
    const timer = setInterval(() => {
      this.ensureDailyFileBackup();
    }, SIX_HOURS_MS);
    timer.unref();
  }
}

export const backupService = new BackupService();

