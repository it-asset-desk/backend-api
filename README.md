# IT Asset Desk: Backend API

Central LAN REST API server written in TypeScript with Express and an embedded SQLite database. Built so multiple IT workstations running [`desktop-app`](https://github.com/it-asset-desk/desktop-app) can share one inventory and maintenance database without installing MySQL or SQL Server.

Part of the [IT Asset Desk](https://github.com/it-asset-desk) organization.

## Features

- Layered Express structure split into routes, controllers, services, repositories, and database modules.
- Embedded SQLite database stored outside the project folder (`C:\ProgramData\BarcodeServer` on Windows, `~/.barcode-server` on Linux/macOS) so code updates do not overwrite data.
- Prints all local Ethernet and Wi-Fi IPv4 addresses on startup and serves a plain HTML status page at `/`.
- Supports rolling backups (`maxBackups`, primary and secondary backup folders) plus JSON export and import endpoints.
- Ships with Windows `.bat` and `.vbs` helper scripts for starting in the background, auto-start on boot, checking status, and stopping the server.

## Project structure

```text
backend-api/
├── src/
│   ├── config/              # Port, host, data/backup paths, migration logic
│   │   └── index.ts
│   ├── database/            # SQLite connection, schema creation, indexes
│   │   ├── connection.ts
│   │   └── schema.ts
│   ├── repositories/        # SQLite queries (device, fault, user, settings)
│   ├── services/            # Business logic (device, fault, auth, user, settings, backup)
│   ├── controllers/         # HTTP handlers (device, fault, auth, user, settings, backup, health)
│   ├── routes/              # Express route definitions
│   ├── middlewares/         # Error handler and request logger
│   ├── types/               # TypeScript interfaces
│   ├── app.ts               # Express app, CORS, status dashboard
│   └── server.ts            # Bootstrap and LAN IP output
├── start-server.bat
├── setup-windows-server.bat
├── build-and-run-forever.bat
├── check-status.bat
├── stop-server.bat
└── package.json
```

## API endpoints

Base URL: `http://<SERVER_IP>:5000`

| Endpoint | Purpose |
| :--- | :--- |
| `GET /` | HTML status page |
| `GET /api/health` | Health check and database row counts |
| `/api/devices` | Device CRUD, barcode/serial lookup, search (`?q=...`) |
| `/api/faults` | Create, list, filter, and resolve maintenance tickets |
| `/api/users` | User management and authentication |
| `/api/settings` | Organization and server settings |
| `/api/backup` | Export, restore, and configure database backups |

## Getting started

### Prerequisites

- Node.js 22+ and npm 9+

### Install and run in development

```bash
git clone https://github.com/it-asset-desk/backend-api.git
cd backend-api
npm install
npm run dev
```

### Build and run in production

```bash
npm run build
npm start
```

On Windows, run `start-server.bat` to launch immediately or `setup-windows-server.bat` to register background auto-start and firewall rules.

## Environment variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `5000` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address |
| `BARCODE_DATA_DIR` | `C:\ProgramData\BarcodeServer` | Root folder for data and config |
| `BARCODE_BACKUP_DIR` | `<DATA_DIR>\backups` | Primary backup folder |
| `DB_PATH` | `<DATA_DIR>\data\inventory.db` | SQLite database file path |

## Related repositories

- [`desktop-app`](https://github.com/it-asset-desk/desktop-app) (Electron + React + TypeScript desktop client)
- [IT Asset Desk organization](https://github.com/it-asset-desk)
