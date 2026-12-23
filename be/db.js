import 'dotenv/config';
import fs from 'fs';
import pg from 'pg';

const config = { connectionString: process.env.DATABASE_URL };

// Di VPS: SSL dengan sertifikat yang di-mount (sama seperti HRIS)
if (process.env.DB_SSL_CA_PATH) {
  config.ssl = {
    ca: fs.readFileSync(process.env.DB_SSL_CA_PATH, 'utf8'),
    rejectUnauthorized: true,
    servername: process.env.DB_SSL_SERVERNAME,
  };
  config.options = '-c timezone=Asia/Jakarta';
}

export const pool = new pg.Pool(config);
