import { createApp, getLocalIpAddresses } from './app';
import { initializeDatabase } from './database/schema';
import { backupService } from './services/backup.service';
import { config } from './config';

function bootstrap(): void {
  try {
    // 1. Initialize SQLite Database Schema & Seed
    initializeDatabase();

    // 1.5 Schedule automatic daily file backups outside code folder
    backupService.scheduleAutoBackup();

    // 2. Create Express Application
    const app = createApp();

    // 3. Start Listening
    app.listen(config.port, config.host, () => {
      const ips = getLocalIpAddresses();
      console.log('\n================================================================');
      console.log('   🚀 خادم منظومة الأجهزة والصيانة المركزي (TypeScript) يعمل بنجاح! ');
      console.log('================================================================');
      console.log(` * منفذ التشغيل (Port): ${config.port}`);
      console.log(` * محرك البيانات: SQLite Enterprise (${config.dbPath})`);
      console.log(` * النسخ الاحتياطي التلقائي: ${config.backupDir}`);
      if (config.extraBackupDirs.length > 0) {
        console.log(` * مسارات نسخ احتياطي إضافية: ${config.extraBackupDirs.join(' | ')}`);
      }
      console.log(` * ملف إعدادات السيرفر: ${config.configFilePath}`);
      console.log(` * البيئة: ${config.isProduction ? 'Production' : 'Development'}`);
      console.log('\n 📡 عناوين الاتصال المتاحة على الشبكة المحلية (LAN):');
      ips.forEach(ip => {
        console.log(`    👉 http://${ip}:${config.port}`);
      });
      console.log(`    👉 http://localhost:${config.port} (على نفس هذا الجهاز)`);
      console.log('================================================================\n');
    });
  } catch (error) {
    console.error('[Fatal Error during bootstrap]:', error);
    process.exit(1);
  }
}

bootstrap();

