const { Pool } = require('pg');
const { DATABASE_URL } = require('../config');

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Neon uchun zarur
});

async function initDb() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        telegram_id BIGINT UNIQUE NOT NULL,
        username    TEXT,
        first_name  TEXT,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id          SERIAL PRIMARY KEY,
        user_id     INT REFERENCES users(id) ON DELETE CASCADE,
        name        TEXT NOT NULL,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_contacts_user_name_lower
      ON contacts (user_id, LOWER(name));
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id          SERIAL PRIMARY KEY,
        contact_id  INT REFERENCES contacts(id) ON DELETE CASCADE,
        amount      BIGINT NOT NULL,
        type        TEXT CHECK (type IN ('lend', 'borrow', 'payback')) NOT NULL,
        description TEXT,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    console.log('→ Jadval(lar) tayyor yoki allaqachon mavjud');
  } catch (err) {
    console.error('DB yaratishda xato:', err.message);
    process.exit(1);
  }
}

module.exports = { pool, initDb };