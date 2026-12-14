import { faultRepository } from '../repositories/fault.repository';
import { deviceRepository } from '../repositories/device.repository';
import { FaultRecord } from '../types';

export class FaultService {
  public getAllFaults(): FaultRecord[] {
    return faultRepository.findAll();
  }

  public getFaultById(id: number): FaultRecord {
    const fault = faultRepository.findById(id);
    if (!fault) {
      throw new Error(`تذكرة العطل برقم (${id}) غير موجودة.`);
    }
    return fault;
  }

  public createFault(data: FaultRecord): FaultRecord {
    if (!data.fault_description) {
      throw new Error('وصف وتفاصيل العطل مطلوبة.');
    }

    const created = faultRepository.create(data);

    // Update notes in matched device if applicable
    if (data.tag_code || data.serial_number) {
      const dev = (data.tag_code && deviceRepository.findByTag(data.tag_code)) ||
                  (data.serial_number && deviceRepository.findBySerial(data.serial_number));
      if (dev && dev.id) {
        const note = `عطل: ${data.fault_description} (سجله: ${data.recorded_by || 'فني الصيانة'})`;
        deviceRepository.updateNotes(dev.id, note);
      }
    }

    return created;
  }

  public updateFault(id: number, data: Partial<FaultRecord>): FaultRecord {
    const updated = faultRepository.update(id, data);
    if (!updated) {
      throw new Error(`تعذر تعديل التذكرة: التذكرة برقم (${id}) غير موجودة.`);
    }
    return updated;
  }

  public deleteFault(id: number): boolean {
    const success = faultRepository.delete(id);
    if (!success) {
      throw new Error(`تعذر حذف التذكرة: التذكرة برقم (${id}) غير موجودة.`);
    }
    return true;
  }
}

export const faultService = new FaultService();

