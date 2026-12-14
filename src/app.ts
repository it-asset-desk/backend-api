import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import os from 'os';
import path from 'path';
import fs from 'fs';
import { apiRouter } from './routes';
import { requestLogger } from './middlewares/requestLogger';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { backupService } from './services/backup.service';
import { config } from './config';

export function createApp(): Application {
  const app = express();

  // CORS & Body Parsers
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Logging Middleware
  app.use(requestLogger);

  // Mount API Router
  app.use('/api', apiRouter);

  // Serve Frontend Web App directly (for any device on LAN without Electron)
  const candidateDists = [
    path.resolve(__dirname, '../../barcode/dist'),
    path.resolve(__dirname, '../public'),
  ];
  for (const distPath of candidateDists) {
    if (fs.existsSync(distPath)) {
      app.use('/app', express.static(distPath));
      app.get(['/app', '/app/*'], (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
      break;
    }
  }

  // In-Browser Status Dashboard
  app.get('/', (_req: Request, res: Response) => {
    const stats = backupService.getStats();
    const ips = getLocalIpAddresses();

    const ipListHtml = ips.map(ip => `
      <div style="background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.3); padding: 8px 14px; border-radius: 8px; font-family: Consolas, monospace; font-size: 15px; color: #38bdf8; display: inline-block; margin: 4px;">
        http://${ip}:${config.port}
      </div>
    `).join('');

    res.send(`
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>خادم المنظومة المركزي (TypeScript) | Barcode LAN Server</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 30px 20px;
      background: #0b1120;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-height: 100vh;
    }
    .card {
      max-width: 820px;
      width: 100%;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 20px;
      padding: 34px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.5);
    }
    .badge-status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #065f46;
      color: #34d399;
      padding: 6px 16px;
      border-radius: 9999px;
      font-size: 14px;
      font-weight: bold;
      margin-bottom: 16px;
    }
    .ts-badge {
      background: #2563eb;
      color: #ffffff;
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 800;
      margin-right: 8px;
      letter-spacing: 0.5px;
    }
    .pulse-dot {
      width: 10px;
      height: 10px;
      background: #10b981;
      border-radius: 50%;
      box-shadow: 0 0 10px #10b981;
    }
    h1 {
      margin: 0 0 8px 0;
      color: #38bdf8;
      font-size: 26px;
    }
    p.subtitle {
      color: #94a3b8;
      font-size: 14px;
      margin: 0 0 24px 0;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .stat-box {
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 18px;
      text-align: center;
    }
    .stat-num {
      font-size: 30px;
      font-weight: 800;
      color: #38bdf8;
      font-family: Consolas, monospace;
    }
    .stat-title {
      font-size: 13px;
      color: #94a3b8;
      margin-top: 6px;
    }
    .section-title {
      font-size: 15px;
      font-weight: bold;
      color: #cbd5e1;
      margin: 22px 0 10px 0;
    }
    .ip-box {
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 24px;
    }
    .links-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .btn-link {
      background: #0284c7;
      color: #ffffff;
      text-decoration: none;
      padding: 9px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      transition: background 0.2s;
    }
    .btn-link:hover {
      background: #0369a1;
    }
    .footer {
      margin-top: 26px;
      font-size: 12px;
      color: #64748b;
      text-align: center;
      border-top: 1px solid #334155;
      padding-top: 16px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge-status">
      <div class="pulse-dot"></div>
      <span class="ts-badge">TypeScript 5</span>
      الخادم المركزي يعمل بنجاح (Enterprise SQLite Architecture)
    </div>
    <h1>خادم منظومة تكويد وصيانة الأجهزة</h1>
    <p class="subtitle">الخادم المركزي المشترك لشبكة العمل المحلية (Local Area Network)</p>

    <div class="grid">
      <div class="stat-box">
        <div class="stat-num">${stats.devicesCount}</div>
        <div class="stat-title">💻 الأجهزة المسجلة</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">${stats.faultsCount}</div>
        <div class="stat-title">🛠️ تذاكر الصيانة</div>
      </div>
      <div class="stat-box">
        <div class="stat-num" style="color: #f59e0b;">${stats.pendingFaultsCount}</div>
        <div class="stat-title">⏳ أعطال قيد الانتظار</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">${stats.usersCount}</div>
        <div class="stat-title">👥 مستخدمين النظام</div>
      </div>
    </div>

    <div class="section-title">📡 روابط الاتصال من أي جهاز آخر على الشبكة المحلية:</div>
    <div class="ip-box">
      <p style="margin: 0 0 10px 0; font-size: 13px; color: #94a3b8;">
        قم بنسخ أي من الروابط التالية وضعها في خانة "عنوان السيرفر المركزي" داخل تطبيق البرنامج على الأجهزة الأخرى:
      </p>
      <div>${ipListHtml}</div>
    </div>

    <div class="section-title">🌐 فتح واجهة البرنامج مباشرة في المتصفح:</div>
    <div style="margin-bottom: 24px;">
      <a class="btn-link" href="/app" style="background: linear-gradient(135deg, #059669, #10b981); font-size: 14px; padding: 12px 24px; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);">
        🚀 الدخول للمنظومة بالمتصفح (Web App)
      </a>
      <span style="font-size: 12px; color: #94a3b8; margin-right: 12px;">(يعمل على أي جهاز أو هاتف بدون تثبيت البرنامج)</span>
    </div>

    <div class="section-title">⚡ فحص مسارات الـ APIs:</div>
    <div class="links-grid">
      <a class="btn-link" href="/api/devices" target="_blank">📋 الأجهزة (/api/devices)</a>
      <a class="btn-link" href="/api/faults" target="_blank">🔧 تذاكر الأعطال (/api/faults)</a>
      <a class="btn-link" href="/api/users" target="_blank">👥 المستخدمين (/api/users)</a>
      <a class="btn-link" href="/api/health" target="_blank">🩺 فحص الصحة (/api/health)</a>
      <a class="btn-link" href="/api/backup/export" target="_blank">💾 تنزيل نسخة احتياطية فورية</a>
    </div>

    <div class="footer">
      مسار قاعدة البيانات: <code style="color:#38bdf8;">${stats.dbPath}</code>
    </div>
  </div>
</body>
</html>
    `);
  });

  // 404 & Error Handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export function getLocalIpAddresses(): string[] {
  const interfaces = os.networkInterfaces();
  const addresses: string[] = [];
  for (const name of Object.keys(interfaces)) {
    const list = interfaces[name];
    if (!list) continue;
    for (const iface of list) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  if (addresses.length === 0) {
    addresses.push('localhost');
  }
  return addresses;
}

