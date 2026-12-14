import fs from 'fs';
import path from 'path';
import { db } from './connection';
import { AppSettings } from '../types';

export function initializeDatabase(): void {
  // 1. Devices Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_type TEXT NOT NULL,
      serial_number TEXT,
      tag_code TEXT,
      location_code TEXT,
      floor TEXT,
      device_seq TEXT,
      department TEXT,
      office_location TEXT,
      username TEXT,
      os_version TEXT,
      ram TEXT,
      hard_disk TEXT,
      ip_address TEXT,
      mac_address TEXT,
      notes TEXT,
      date_out TEXT,
      created_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_devices_tag ON devices(tag_code);
    CREATE INDEX IF NOT EXISTS idx_devices_serial ON devices(serial_number);
    CREATE INDEX IF NOT EXISTS idx_devices_dept ON devices(department);
    CREATE INDEX IF NOT EXISTS idx_devices_ip ON devices(ip_address);

    -- 2. Faults Table
    CREATE TABLE IF NOT EXISTS faults (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER,
      tag_code TEXT,
      serial_number TEXT,
      device_type TEXT,
      department TEXT,
      floor TEXT,
      fault_description TEXT,
      recorded_by TEXT,
      recorded_by_username TEXT,
      status TEXT DEFAULT 'pending',
      destination TEXT DEFAULT 'internal',
      external_vendor TEXT,
      exit_permit_no TEXT,
      received_at TEXT,
      repaired_at TEXT,
      repair_notes TEXT,
      created_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_faults_tag ON faults(tag_code);
    CREATE INDEX IF NOT EXISTS idx_faults_status ON faults(status);
    CREATE INDEX IF NOT EXISTS idx_faults_device_id ON faults(device_id);

    -- 3. Users Table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

    -- 4. Settings Key-Value Table
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  // Safe migrations for faults table
  try {
    db.exec(`ALTER TABLE faults ADD COLUMN destination TEXT DEFAULT 'internal'`);
  } catch (_) {}
  try {
    db.exec(`ALTER TABLE faults ADD COLUMN external_vendor TEXT`);
  } catch (_) {}
  try {
    db.exec(`ALTER TABLE faults ADD COLUMN exit_permit_no TEXT`);
  } catch (_) {}
  try {
    db.exec(`CREATE INDEX IF NOT EXISTS idx_faults_destination ON faults(destination)`);
  } catch (_) {}

  seedInitialData();
}

function seedInitialData(): void {
  // Check users count
  const userRow = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userRow.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (username, password, name, role, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertUser.run('admin', '123', 'مدير المنظومة', 'admin', new Date().toISOString());
  }

  // Check settings count
  const settingsRow = db.prepare('SELECT COUNT(*) as count FROM settings').get() as { count: number };
  if (settingsRow.count === 0) {
    const defaultSettings: AppSettings = {
      printerName: '',
      darkness: 22,
      speed: 3,
      headerTitle: 'DEVICE SERVICE TAG',
      technicianName: '',
    };
    const insertSetting = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    for (const [key, value] of Object.entries(defaultSettings)) {
      insertSetting.run(key, JSON.stringify(value));
    }
  }

  // Auto-migration from existing Electron app data if database is brand new
  try {
    const deviceRow = db.prepare('SELECT COUNT(*) as count FROM devices').get() as { count: number };
    if (deviceRow.count === 0) {
      const appData = process.env.APPDATA || (process.platform === 'darwin' ? process.env.HOME + '/Library/Preferences' : process.env.HOME + '/.local/share') || '';
      const candidatePaths = [
        path.join(appData, 'Electron', 'service_tags.json'),
        path.join(appData, 'device-tag-manager', 'service_tags.json'),
      ];

      for (const p of candidatePaths) {
        if (fs.existsSync(p)) {
          const content = JSON.parse(fs.readFileSync(p, 'utf-8'));
          if (content.devices && Array.isArray(content.devices) && content.devices.length > 0) {
            importLegacyData(content);
            console.log(`[OK] Successfully migrated ${content.devices.length} devices from: ${p}`);
            break;
          }
        }
      }
    }
  } catch (err: any) {
    console.warn('[Warning] Migration error:', err.message);
  }
}

function importLegacyData(data: any): void {
  const insertDevice = db.prepare(`
    INSERT INTO devices (
      device_type, serial_number, tag_code, location_code, floor, device_seq,
      department, office_location, username, os_version, ram, hard_disk,
      ip_address, mac_address, notes, date_out, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  if (Array.isArray(data.devices)) {
    for (const d of data.devices) {
      insertDevice.run(
        d.device_type || 'PC',
        d.serial_number || '',
        d.tag_code || '',
        d.location_code || '',
        d.floor !== undefined ? String(d.floor) : '',
        d.device_seq !== undefined ? String(d.device_seq) : '',
        d.department || '',
        d.office_location || '',
        d.username || '',
        d.os_version || '',
        d.ram || '',
        d.hard_disk || '',
        d.ip_address || '',
        d.mac_address || '',
        d.notes || '',
        d.date_out || new Date().toISOString().slice(0, 10),
        d.created_at || new Date().toISOString()
      );
    }
  }

  const insertFault = db.prepare(`
    INSERT INTO faults (
      device_id, tag_code, serial_number, device_type, department, floor,
      fault_description, recorded_by, recorded_by_username, status,
      received_at, repaired_at, repair_notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  if (Array.isArray(data.faults)) {
    for (const f of data.faults) {
      insertFault.run(
        f.device_id || null,
        f.tag_code || '',
        f.serial_number || '',
        f.device_type || '',
        f.department || '',
        f.floor !== undefined ? String(f.floor) : '',
        f.fault_description || '',
        f.recorded_by || '',
        f.recorded_by_username || '',
        f.status || 'pending',
        f.received_at || new Date().toISOString(),
        f.repaired_at || '',
        f.repair_notes || '',
        f.created_at || new Date().toISOString()
      );
    }
  }

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (username, password, name, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  if (Array.isArray(data.users)) {
    for (const u of data.users) {
      insertUser.run(
        u.username.trim().toLowerCase(),
        u.password || '123',
        u.name || u.username,
        u.role || 'user',
        u.createdAt || new Date().toISOString()
      );
    }
  }
}

