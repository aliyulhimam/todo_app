import { db } from "../src/lib/db.js";

async function migrate() {
  try {
    console.log("Checking if user_id column exists...");
    
    // Check if column exists
    const [columns] = await db.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='tasks' AND COLUMN_NAME='user_id'"
    );

    if (columns.length > 0) {
      console.log("user_id column already exists, skipping...");
      process.exit(0);
    }

    // Add user_id column
    console.log("Adding user_id column to tasks table...");
    await db.query("ALTER TABLE tasks ADD COLUMN user_id INT");

    // Add foreign key constraint (skip if it fails due to table structure)
    console.log("Adding foreign key constraint...");
    try {
      await db.query(
        "ALTER TABLE tasks ADD CONSTRAINT fk_tasks_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE"
      );
    } catch (fkErr) {
      console.warn("Foreign key constraint could not be added:", fkErr.message);
    }

    console.log("Migration completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exit(1);
  }
}

migrate();
