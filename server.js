{
  "name": "stagehire-backend",
  "version": "1.0.0",
  "description": "StageHire.in backend with PostgreSQL admin panel and Excel export",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "exceljs": "^4.4.0",
    "express": "^4.18.3",
    "jsonwebtoken": "^9.0.2",
    "pg": "^8.11.5"
  },
  "engines": {
    "node": ">=18"
  }
}