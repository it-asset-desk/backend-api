import { db } from '../database/connection';
import { FaultRecord } from '../types';

export class FaultRepository {
  public findAll(): FaultRecord[] {
    return db.prepare('SELECT * FROM faults ORDER BY id DESC').all() as unknown as FaultRecord[];
  }

  public findById(id: number): FaultRecord | null {
    const row = db.prepare('SELECT * FROM faults WHERE id = ?').get(id);
    return (row as unknown as FaultRecord) || null;
  }

  public findByTag(tag: string): FaultRecord[] {
    return db.prepare('SELECT * FROM faults WHERE LOWER(tag_code) = LOWER(?) ORDER BY id DESC').all(tag.trim()) as unknown as FaultRecord[];
  }

  public create(fault: FaultRecord): FaultRecord {
    const stmt = db.prepare(`
      INSERT INTO faults (
        device_id, tag_code, serial_number, device_type, department, floor,
        fault_description, recorded_by, recorded_by_username, status,
        destination, external_vendor, exit_permit_no,
        received_at, repaired_at, repair_notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const created_at = fault.created_at || new Date().toISOString();
    const info = stmt.run(
      fault.device_id || null,
      fault.tag_code || '',
      fault.serial_number || '',
      fault.device_type || '',
      fault.department || '',
      fault.floor !== undefined ? String(fault.floor) : '',
      fault.fault_description || '',
      fault.recorded_by || '',
      fault.recorded_by_username || '',
      fault.status || 'pending',
      fault.destination || 'internal',
      fault.external_vendor || '',
      fault.exit_permit_no || '',
      fault.received_at || new Date().toISOString(),
      fault.repaired_at || '',
      fault.repair_notes || '',
      created_at
    );

    return this.findById(Number(info.lastInsertRowid))!;
  }

  public update(id: number, fault: Partial<FaultRecord>): FaultRecord | null {
    const existing = this.findById(id);
    if (!existing) return null;

    const stmt = db.prepare(`
      UPDATE faults SET
        fault_description = ?, recorded_by = ?, recorded_by_username = ?,
        status = ?, destination = ?, external_vendor = ?, exit_permit_no = ?,
        received_at = ?, repaired_at = ?, repair_notes = ?
      WHERE id = ?
    `);

    stmt.run(
      (fault.fault_description !== undefined ? fault.fault_description : existing.fault_description) ?? '',
      (fault.recorded_by !== undefined ? fault.recorded_by : existing.recorded_by) ?? '',
      (fault.recorded_by_username !== undefined ? fault.recorded_by_username : existing.recorded_by_username) ?? '',
      (fault.status !== undefined ? fault.status : existing.status) ?? 'pending',
      (fault.destination !== undefined ? fault.destination : existing.destination) ?? 'internal',
      (fault.external_vendor !== undefined ? fault.external_vendor : existing.external_vendor) ?? '',
      (fault.exit_permit_no !== undefined ? fault.exit_permit_no : existing.exit_permit_no) ?? '',
      (fault.received_at !== undefined ? fault.received_at : existing.received_at) ?? '',
      (fault.repaired_at !== undefined ? fault.repaired_at : existing.repaired_at) ?? '',
      (fault.repair_notes !== undefined ? fault.repair_notes : existing.repair_notes) ?? '',
      id
    );

    return this.findById(id);
  }

  public delete(id: number): boolean {
    const info = db.prepare('DELETE FROM faults WHERE id = ?').run(id);
    return info.changes > 0;
  }

  public count(): number {
    const row = db.prepare('SELECT COUNT(*) as count FROM faults').get() as { count: number };
    return row.count;
  }

  public pendingCount(): number {
    const row = db.prepare("SELECT COUNT(*) as count FROM faults WHERE status = 'pending'").get() as { count: number };
    return row.count;
  }
}

export const faultRepository = new FaultRepository();
