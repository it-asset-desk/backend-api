import path from 'path';
import fs from 'fs';
import os from 'os';

export interface AppConfig {
  port: number;
  host: string;
  dataDir: string;
  backupDir: string;
  extraBackupDirs: string[];
  maxBackups: number;
  configFilePath: string;
  dbPath: string;
  isProduction: boolean;
}

interface ServerFileConfig {
  backupDir?: string;
  extraBackupDirs?: string[];
  maxBackups?: number;
}

const PORT = parseInt(process.env.PORT || '5000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const isProduction = process.env.NODE_ENV === 'production';

// Store database & config in a permanent OS-level directory OUTSIDE the code folder
// so updating/replacing the backend code NEVER overwrites production data or settings.
const DEFAULT_BASE_DIR =
  process.platform === 'win32'
    ? path.join(process.env.PROGRAMDATA || 'C:\\ProgramData', 'BarcodeServer')
    : path.join(os.homedir(), '.barcode-server');

const EXTERNAL_BASE_DIR = process.env.BARCODE_DATA_DIR || process.env.DATA_DIR || DEFAULT_BASE_DIR;
const DATA_DIR = path.join(EXTERNAL_BASE_DIR, 'data');
const DEFAULT_BACKUP_DIR = path.join(EXTERNAL_BASE_DIR, 'backups');
const CONFIG_FILE_PATH = path.join(EXTERNAL_BASE_DIR, 'server-config.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadServerFileConfig(): ServerFileConfig {
  try {
    if (!fs.existsSync(CONFIG_FILE_PATH)) {
      const initialConfig: ServerFileConfig = {
        backupDir: DEFAULT_BACKUP_DIR,
        extraBackupDirs: [],
        maxBackups: 30,
      };
      fs.writeFileSync(CONFIG_FILE_PATH, JSON.stringify(initialConfig, null, 2), 'utf-8');
      return initialConfig;
    }
    const raw = fs.readFileSync(CONFIG_FILE_PATH, 'utf-8');
    return JSON.parse(raw) as ServerFileConfig;
  } catch (err) {
    console.error('[Config] تعذر قراءة ملف server-config.json، سيتم استخدام الإعدادات الافتراضية:', err);
    return {};
  }
}

const fileConfig = loadServerFileConfig();

const BACKUP_DIR =
  process.env.BARCODE_BACKUP_DIR ||
  process.env.BACKUP_DIR ||
  (fileConfig.backupDir && fileConfig.backupDir.trim()) ||
  DEFAULT_BACKUP_DIR;

const EXTRA_BACKUP_DIRS = Array.isArray(fileConfig.extraBackupDirs)
  ? fileConfig.extraBackupDirs.map(d => String(d).trim()).filter(Boolean)
  : [];

const MAX_BACKUPS =
  typeof fileConfig.maxBackups === 'number' && fileConfig.maxBackups > 0
    ? fileConfig.maxBackups
    : 30;

try {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
} catch (err) {
  console.error(`[Config] تعذر إنشاء مجلد النسخ الاحتياطي (${BACKUP_DIR}):`, err);
}

const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'inventory.db');

// One-time safe migration: if the new external DB does not exist yet,
// migrate any existing legacy DB from inside the project folder (<project>/data/inventory.db).
const LEGACY_DB_PATH = path.resolve(__dirname, '../../data/inventory.db');
if (!fs.existsSync(DB_PATH) && fs.existsSync(LEGACY_DB_PATH)) {
  try {
    fs.copyFileSync(LEGACY_DB_PATH, DB_PATH);
    console.log(`[Migration] تم نقل قاعدة البيانات تلقائياً إلى المسار الدائم: ${DB_PATH}`);
  } catch (err) {
    console.error('[Migration] تعذر نقل قاعدة البيانات القديمة:', err);
  }
}

export function getLiveBackupSettings(): { backupDirs: string[]; maxBackups: number } {
  const latest = loadServerFileConfig();
  const primaryDir =
    process.env.BARCODE_BACKUP_DIR ||
    process.env.BACKUP_DIR ||
    (latest.backupDir && latest.backupDir.trim()) ||
    DEFAULT_BACKUP_DIR;

  const extras = Array.isArray(latest.extraBackupDirs)
    ? latest.extraBackupDirs.map(d => String(d).trim()).filter(Boolean)
    : [];

  const allDirs = Array.from(new Set([primaryDir, ...extras]));
  const maxBackups =
    typeof latest.maxBackups === 'number' && latest.maxBackups > 0
      ? latest.maxBackups
      : 30;

  return { backupDirs: allDirs, maxBackups };
}

export const config: AppConfig = {
  port: PORT,
  host: HOST,
  dataDir: DATA_DIR,
  backupDir: BACKUP_DIR,
  extraBackupDirs: EXTRA_BACKUP_DIRS,
  maxBackups: MAX_BACKUPS,
  configFilePath: CONFIG_FILE_PATH,
  dbPath: DB_PATH,
  isProduction,
};

