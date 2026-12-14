export interface DeviceRecord {
  id?: number;
  device_type: string;
  serial_number: string;
  tag_code?: string;
  location_code?: string;
  floor?: number | string;
  device_seq?: number | string;
  department: string;
  office_location?: string;
  username?: string;
  os_version: string;
  ram?: string;
  hard_disk?: string;
  ip_address: string;
  mac_address: string;
  notes?: string;
  date_out: string;
  created_at?: string;
}

export type MaintenanceDestination = 'internal' | 'hospital_workshop' | 'external_repair';

export type FaultStatus = 
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'out_for_repair'
  | 'returned_repaired'
  | 'returned_unrepaired';

export interface FaultRecord {
  id?: number;
  device_id?: number | null;
  tag_code: string;
  serial_number: string;
  device_type: string;
  department: string;
  floor?: number | string;
  fault_description: string;
  recorded_by: string;
  recorded_by_username: string;
  status: FaultStatus;
  destination?: MaintenanceDestination;
  external_vendor?: string;
  exit_permit_no?: string;
  received_at: string;
  repaired_at?: string;
  repair_notes?: string;
  created_at?: string;
}

export interface UserAccount {
  id: number;
  username: string;
  password?: string;
  name: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface CreateUserInput {
  username: string;
  password: string;
  name: string;
  role?: 'admin' | 'user';
}

export interface UpdateUserInput {
  name?: string;
  password?: string;
  role?: 'admin' | 'user';
}

export interface AppSettings {
  printerName: string;
  darkness: number;
  speed: number;
  headerTitle: string;
  technicianName: string;
  serverUrl?: string;
}

export interface DatabaseStats {
  devicesCount: number;
  faultsCount: number;
  pendingFaultsCount: number;
  usersCount: number;
  dbPath: string;
}

export interface BackupPayload {
  exportDate: string;
  version: string;
  devices: DeviceRecord[];
  faults: FaultRecord[];
  users: Omit<UserAccount, 'password'>[];
  settings: AppSettings;
}

