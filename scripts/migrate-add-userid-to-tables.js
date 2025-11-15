import { db } from "../src/lib/db.js";

async function ensureColumn(table) {
  try {
    const [cols] = await db.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = ? AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'user_id'",
      [table]
    );
    if (cols.length === 0) {
      console.log(`Adding user_id column to ${table}...`);
      await db.query(`ALTER TABLE ${table} ADD COLUMN user_id INT NULL`);
      console.log(`Added user_id to ${table}`);
    } else {
      console.log(`Table ${table} already has user_id`);
    }
  } catch (err) {
    console.error(`Error altering ${table}:`, err.message);
    process.exit(1);
  }
}

async function run() {
  try {
    await ensureColumn('tasks');
    await ensureColumn('meetings');
    await ensureColumn('projects');
    console.log('All migrations done.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
}

run();
