<div align="center">

# ⚙️ IT Asset Desk — Backend API

**Central LAN REST API Server for IT Asset Management, Barcode Inventory & Maintenance Tracking**

[![Node.js](https://img.shields.io/badge/Node.js-22+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-Embedded-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

Part of the [**IT Asset Desk**](https://github.com/it-asset-desk) suite • Powers [**desktop-app**](https://github.com/it-asset-desk/desktop-app)

</div>

---

## 📋 Overview

**IT Asset Desk — Backend API** is a zero-dependency, strict **TypeScript** central LAN server designed to let multiple IT workstations and technicians collaborate in real time on a shared **SQLite** database. Built with a clean layered architecture, automatic LAN IP discovery, persistent OS-level data storage, and automated rolling backups, it requires **no external database installation** (no MySQL/SQL Server setup needed).

---

## ✨ Key Features

- **🏛️ Clean Layered Architecture** — Clear separation of concerns across `routes → controllers → services → repositories → database`.
- **⚡ Zero External Database Setup** — Embedded indexed SQLite database stored safely outside the codebase (`C:\ProgramData\BarcodeServer` on Windows, `~/.barcode-server` on Linux/macOS) so code updates never overwrite production data.
- **🌐 Automatic LAN Discovery** — Detects and displays all available local network and Wi-Fi IPv4 addresses on startup, alongside a built-in browser status dashboard at `/`.
- **💾 Automated & Multi-Target Backups** — Configurable rolling backups (`maxBackups`, primary & extra backup directories) plus JSON export/import endpoints.
- **🖥️ Windows Server Ready** — Includes turnkey `.bat` and `.vbs` scripts for silent background execution, auto-start on boot, status checks, and clean shutdown.

---

## 🏗️ Project Structure

```text
backend-api/
├── src/
│   ├── config/              # Port, host, persistent data/backup directories & migration logic
│   │   └── index.ts
│   ├── database/            # SQLite connection, schema initialization & indexes
│   │   ├── connection.ts
│   │   └── schema.ts
│   ├── repositories/        # Data Access Layer (DAL)
│   │   ├── device.repository.ts
│   │   ├── fault.repository.ts
│   │   ├── user.repository.ts
│   │   └── settings.repository.ts
│   ├── services/            # Business Logic Layer (BLL)
│   │   ├── device.service.ts
│   │   ├── fault.service.ts
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── settings.service.ts
│   │   └── backup.service.ts
│   ├── controllers/         # HTTP Request Handlers
│   │   ├── device.controller.ts
│   │   ├── fault.controller.ts
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── settings.controller.ts
│   │   ├── backup.controller.ts
│   │   └── health.controller.ts
│   ├── routes/              # REST API Route Definitions
│   ├── middlewares/         # Unified error handler & request logger
│   ├── types/               # Strict TypeScript domain interfaces
│   ├── app.ts               # Express app, CORS & status dashboard
│   └── server.ts            # Server bootstrap & LAN interface reporter
├── start-server.bat         # Quick launch on Windows
├── setup-windows-server.bat # Configure Windows auto-start & firewall
├── build-and-run-forever.bat
├── check-status.bat
├── stop-server.bat
└── package.json
```

---

## 📡 API Endpoints

Base URL: `http://<SERVER_IP>:5000`

| Endpoint | Description |
| :--- | :--- |
| `GET /` | Built-in server status dashboard (HTML) |
| `GET /api/health` | Server health check & live database statistics |
| `/api/devices` | Full CRUD, barcode/serial lookup, and search (`?q=...`) for registered IT assets |
| `/api/faults` | Create, track, filter, and resolve maintenance fault tickets |
| `/api/users` | User management & authentication endpoints |
| `/api/settings` | Organization & system configuration |
| `/api/backup` | Export, restore, and configure automated database backups |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `v22+`
- **npm** `v9+`

### Installation

```bash
git clone https://github.com/it-asset-desk/backend-api.git
cd backend-api
npm install
```

### Running in Development

```bash
npm run dev
```

### Building & Running in Production

```bash
npm run build
npm start
```

### Windows LAN Server Setup

Double-click `start-server.bat` for immediate launch, or run `setup-windows-server.bat` to configure background auto-start on boot.

---

## ⚙️ Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | HTTP server port |
| `HOST` | `0.0.0.0` | Network bind interface |
| `BARCODE_DATA_DIR` | `C:\ProgramData\BarcodeServer` | Persistent data & config root directory |
| `BARCODE_BACKUP_DIR` | `<DATA_DIR>\backups` | Primary backup directory |
| `DB_PATH` | `<DATA_DIR>\data\inventory.db` | Custom SQLite database file path |

---

## 🔗 Related Repositories

- [**desktop-app**](https://github.com/it-asset-desk/desktop-app) — Electron + React + TypeScript Desktop Application
- [**IT Asset Desk Organization**](https://github.com/it-asset-desk) — Overview & architecture documentation
