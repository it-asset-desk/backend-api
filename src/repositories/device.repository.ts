import { db } from '../database/connection';
import { DeviceRecord } from '../types';

export class DeviceRepository {
  public findAll(search: string = ''): DeviceRecord[] {
    if (search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`;
      const stmt = db.prepare(`
        SELECT * FROM devices 
        WHERE LOWER(tag_code) LIKE ? 
           OR LOWER(serial_number) LIKE ? 
           OR LOWER(department) LIKE ? 
           OR LOWER(ip_address) LIKE ? 
           OR LOWER(device_type) LIKE ?
        ORDER BY id DESC
      `);
      return stmt.all(term, term, term, term, term) as unknown as DeviceRecord[];
    }
    return db.prepare('SELECT * FROM devices ORDER BY id DESC').all() as unknown as DeviceRecord[];
  }

  public findById(id: number): DeviceRecord | null {
    const row = db.prepare('SELECT * FROM devices WHERE id = ?').get(id);
    return (row as unknown as DeviceRecord) || null;
  }

  public findByTag(tag: string): DeviceRecord | null {
    const row = db.prepare('SELECT * FROM devices WHERE TRIM(LOWER(tag_code)) = LOWER(?)').get(tag.trim());
    return (row as unknown as DeviceRecord) || null;
  }

  public findBySerial(serial: string): DeviceRecord | null {
    const row = db.prepare('SELECT * FROM devices WHERE TRIM(LOWER(serial_number)) = LOWER(?)').get(serial.trim());
    return (row as unknown as DeviceRecord) || null;
  }

  public findByMac(mac: string): DeviceRecord | null {
    const row = db.prepare('SELECT * FROM devices WHERE TRIM(LOWER(mac_address)) = LOWER(?)').get(mac.trim());
    return (row as unknown as DeviceRecord) || null;
  }

  public create(dev: DeviceRecord): DeviceRecord {
    const stmt = db.prepare(`
      INSERT INTO devices (
        device_type, serial_number, tag_code, location_code, floor, device_seq,
        department, office_location, username, os_version, ram, hard_disk,
        ip_address, mac_address, notes, date_out, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const created_at = dev.created_at || new Date().toISOString();
    const info = stmt.run(
      dev.device_type || 'PC',
      dev.serial_number || '',
      dev.tag_code || '',
      dev.location_code || '',
      dev.floor !== undefined ? String(dev.floor) : '',
      dev.device_seq !== undefined ? String(dev.device_seq) : '',
      dev.department || '',
      dev.office_location || '',
      dev.username || '',
      dev.os_version || '',
      dev.ram || '',
      dev.hard_disk || '',
      dev.ip_address || '',
      dev.mac_address || '',
      dev.notes || '',
      dev.date_out || new Date().toISOString().slice(0, 10),
      created_at
    );

    return this.findById(Number(info.lastInsertRowid))!;
  }

  public update(id: number, dev: Partial<DeviceRecord>): DeviceRecord | null {
    const existing = this.findById(id);
    if (!existing) return null;

    const stmt = db.prepare(`
      UPDATE devices SET
        device_type = ?, serial_number = ?, tag_code = ?, location_code = ?, floor = ?, device_seq = ?,
        department = ?, office_location = ?, username = ?, os_version = ?, ram = ?, hard_disk = ?,
        ip_address = ?, mac_address = ?, notes = ?, date_out = ?
      WHERE id = ?
    `);

    stmt.run(
      (dev.device_type !== undefined ? dev.device_type : existing.device_type) ?? '',
      (dev.serial_number !== undefined ? dev.serial_number : existing.serial_number) ?? '',
      (dev.tag_code !== undefined ? dev.tag_code : existing.tag_code) ?? '',
      (dev.location_code !== undefined ? dev.location_code : existing.location_code) ?? '',
      (dev.floor !== undefined ? String(dev.floor) : existing.floor) ?? '',
      (dev.device_seq !== undefined ? String(dev.device_seq) : existing.device_seq) ?? '',
      (dev.department !== undefined ? dev.department : existing.department) ?? '',
      (dev.office_location !== undefined ? dev.office_location : existing.office_location) ?? '',
      (dev.username !== undefined ? dev.username : existing.username) ?? '',
      (dev.os_version !== undefined ? dev.os_version : existing.os_version) ?? '',
      (dev.ram !== undefined ? dev.ram : existing.ram) ?? '',
      (dev.hard_disk !== undefined ? dev.hard_disk : existing.hard_disk) ?? '',
      (dev.ip_address !== undefined ? dev.ip_address : existing.ip_address) ?? '',
      (dev.mac_address !== undefined ? dev.mac_address : existing.mac_address) ?? '',
      (dev.notes !== undefined ? dev.notes : existing.notes) ?? '',
      (dev.date_out !== undefined ? dev.date_out : existing.date_out) ?? '',
      id
    );

    return this.findById(id);
  }

  public delete(id: number): boolean {
    const info = db.prepare('DELETE FROM devices WHERE id = ?').run(id);
    return info.changes > 0;
  }

  public updateNotes(id: number, notes: string): void {
    db.prepare('UPDATE devices SET notes = ? WHERE id = ?').run(notes, id);
  }

  public count(): number {
    const row = db.prepare('SELECT COUNT(*) as count FROM devices').get() as { count: number };
    return row.count;
  }
}

export const deviceRepository = new DeviceRepository();
