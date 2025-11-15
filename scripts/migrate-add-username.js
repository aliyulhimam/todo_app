import { db } from "../src/lib/db.js";

async function migrate() {
  try {
    console.log("Checking if username column exists on users...");

    const [cols] = await db.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='users' AND TABLE_SCHEMA=DATABASE() AND COLUMN_NAME='username'"
    );

    if (cols.length > 0) {
      console.log("username column already exists. Skipping.");
      process.exit(0);
    }

    console.log("Adding username column to users table...");
    await db.query("ALTER TABLE users ADD COLUMN username VARCHAR(100) NULL");

    console.log("Creating unique index on username...");
    await db.query("CREATE UNIQUE INDEX ux_users_username ON users (username)");

    console.log("Migration completed.");
    process.exit(0);
  } catch (err) {
    console.error("Migration error:", err.message);
    process.exit(1);
  }
}

migrate();
