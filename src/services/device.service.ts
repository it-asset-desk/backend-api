import { deviceRepository } from '../repositories/device.repository';
import { DeviceRecord } from '../types';

export class DeviceService {
  public getAllDevices(search?: string): DeviceRecord[] {
    return deviceRepository.findAll(search);
  }

  public getDeviceById(id: number): DeviceRecord {
    const device = deviceRepository.findById(id);
    if (!device) {
      throw new Error(`الجهاز برقم (${id}) غير موجود.`);
    }
    return device;
  }

  public getDeviceByTag(tag: string): DeviceRecord | null {
    return deviceRepository.findByTag(tag);
  }

  public getDeviceBySerial(serial: string): DeviceRecord | null {
    return deviceRepository.findBySerial(serial);
  }

  private isIgnoredMac(mac: string): boolean {
    const normalized = mac.trim().toLowerCase();
    return (
      !normalized ||
      normalized === '-' ||
      normalized === 'n/a' ||
      normalized === 'none' ||
      normalized === '00:00:00:00:00:00' ||
      normalized === '00-00-00-00-00-00'
    );
  }

  private createConflictError(message: string): Error {
    const err = new Error(message) as Error & { status?: number };
    err.status = 409;
    return err;
  }

  private validateUniqueness(data: Partial<DeviceRecord>, excludeId?: number): void {
    const serial = (data.serial_number || '').trim();
    if (serial) {
      const existingBySerial = deviceRepository.findBySerial(serial);
      if (existingBySerial && existingBySerial.id !== excludeId) {
        throw this.createConflictError(
          `هذا الجهاز مسجل بالفعل! السيريال (${serial}) مسجل مسبقاً بكود [${existingBySerial.tag_code || 'بدون كود'}] في (${existingBySerial.department || 'غير محدد'}).`
        );
      }
    }

    const tag = (data.tag_code || '').trim();
    if (tag) {
      const existingByTag = deviceRepository.findByTag(tag);
      if (existingByTag && existingByTag.id !== excludeId) {
        throw this.createConflictError(
          `الكود الموحد (${tag}) مسجل بالفعل لجهاز آخر (سيريال: ${existingByTag.serial_number || 'غير محدد'}) في (${existingByTag.department || 'غير محدد'}).`
        );
      }
    }

    const mac = (data.mac_address || '').trim();
    if (!this.isIgnoredMac(mac)) {
      const existingByMac = deviceRepository.findByMac(mac);
      if (existingByMac && existingByMac.id !== excludeId) {
        throw this.createConflictError(
          `الماك أدرس (${mac}) مسجل بالفعل لجهاز آخر بكود [${existingByMac.tag_code || 'بدون كود'}] (سيريال: ${existingByMac.serial_number || 'غير محدد'}).`
        );
      }
    }
  }

  public createDevice(data: DeviceRecord): DeviceRecord {
    if (!data.device_type) {
      throw new Error('نوع الجهاز مطلوب (device_type is required)');
    }
    this.validateUniqueness(data);
    return deviceRepository.create(data);
  }

  public updateDevice(id: number, data: Partial<DeviceRecord>): DeviceRecord {
    this.validateUniqueness(data, id);
    const updated = deviceRepository.update(id, data);
    if (!updated) {
      throw new Error(`تعذر تعديل الجهاز: الجهاز برقم (${id}) غير موجود.`);
    }
    return updated;
  }

  public deleteDevice(id: number): boolean {
    const success = deviceRepository.delete(id);
    if (!success) {
      throw new Error(`تعذر حذف الجهاز: الجهاز برقم (${id}) غير موجود.`);
    }
    return true;
  }
}

export const deviceService = new DeviceService();

