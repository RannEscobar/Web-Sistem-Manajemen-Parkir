require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

pool.connect((err, client, release) => {
  if (err) {
    return console.error('🔴 Error saat koneksi ke PostgreSQL:', err.stack);
  }
  release();
  console.log('✅ PostgreSQL berhasil terhubung!');
});

module.exports = pool;