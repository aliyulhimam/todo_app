import { db } from "@/lib/db";
import fs from "fs/promises";
import path from "path";
import jwt from "jsonwebtoken";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "tasks.json");

async function ensureDataFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(DATA_FILE);
    } catch (e) {
      await fs.writeFile(DATA_FILE, JSON.stringify([]), "utf8");
    }
  } catch (e) {
    // ignore
  }
}

async function readLocalTasks() {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    return JSON.parse(raw || "[]");
  } catch (e) {
    return [];
  }
}

async function writeLocalTasks(tasks) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), "utf8");
}

function getTokenFromReq(req) {
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  return auth.split(" ")[1];
}

function verifyToken(token) {
  const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return null;
  }
}

// GET semua task (scoped per user)
export async function GET(req) {
  try {
    // ensure user_id column exists (MySQL 8+ supports IF NOT EXISTS)
    try {
      await db.query("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS user_id INT NULL");
    } catch (e) {
      // ignore
    }

    const token = getTokenFromReq(req);
    if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const payload = verifyToken(token);
    if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
    const userId = payload.id;

    const [rows] = await db.query("SELECT * FROM tasks WHERE user_id = ? ORDER BY deadline ASC", [userId]);
    return Response.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    // fallback to local file
    try {
      const local = await readLocalTasks();
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;
      const filtered = Array.isArray(local) ? local.filter((t) => t.userId === userId) : [];
      return Response.json(filtered);
    } catch (e) {
      return Response.json({ error: error.message }, { status: 500 });
    }
  }
}


// POST tambah task (dengan priority & deadline)
export async function POST(req) {
  try {
    const body = await req.json();
    const { title, priority, deadline } = body;

    if (!title) {
      return Response.json({ error: "Judul tidak boleh kosong" }, { status: 400 });
    }

    try {
      try { await db.query("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS user_id INT NULL"); } catch (e) {}
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;

      await db.query(
        "INSERT INTO tasks (title, priority, deadline, user_id) VALUES (?, ?, ?, ?)",
        [title, priority || "Normal", deadline || null, userId]
      );
      return Response.json({ message: "Task berhasil ditambahkan" });
    } catch (dbErr) {
      // Fallback: save into local file with synthetic id and default completed=false
      const local = await readLocalTasks();
      const newTask = {
        id: Date.now(),
        title,
        priority: priority || "Normal",
        deadline: deadline || null,
        completed: false,
        userId: null,
      };
      try {
        const token = getTokenFromReq(req);
        if (token) {
          const payload = verifyToken(token);
          if (payload) newTask.userId = payload.id;
        }
      } catch (e) {}
      local.push(newTask);
      await writeLocalTasks(local);
      return Response.json({ message: "Task berhasil ditambahkan (local fallback)" });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}


// PUT ubah status task (selesai/belum)
export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, completed, title, priority, deadline } = body;

    if (!id) return Response.json({ error: "Missing task id" }, { status: 400 });

    try {
      try { await db.query("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS user_id INT NULL"); } catch (e) {}
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;

      if (typeof completed !== "undefined") {
        await db.query("UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?", [completed, id, userId]);
      }

      if (typeof title !== "undefined" || typeof priority !== "undefined" || typeof deadline !== "undefined") {
        const clauses = [];
        const params = [];
        if (typeof title !== "undefined") { clauses.push("title = ?"); params.push(title); }
        if (typeof priority !== "undefined") { clauses.push("priority = ?"); params.push(priority); }
        if (typeof deadline !== "undefined") { clauses.push("deadline = ?"); params.push(deadline || null); }
        if (clauses.length > 0) {
          const sql = `UPDATE tasks SET ${clauses.join(", ")} WHERE id = ? AND user_id = ?`;
          params.push(id, userId);
          await db.query(sql, params);
        }
      }

      return Response.json({ message: "Task berhasil diperbarui" });
    } catch (dbErr) {
      const local = await readLocalTasks();
      const updated = local.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            ...(typeof completed !== "undefined" ? { completed } : {}),
            ...(typeof title !== "undefined" ? { title } : {}),
            ...(typeof priority !== "undefined" ? { priority } : {}),
            ...(typeof deadline !== "undefined" ? { deadline } : {}),
          };
        }
        return t;
      });
      await writeLocalTasks(updated);
      return Response.json({ message: "Task berhasil diperbarui (local fallback)" });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// DELETE hapus task
export async function DELETE(req) {
  try {
    const body = await req.json();
    const { id } = body;

    try {
      try { await db.query("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS user_id INT NULL"); } catch (e) {}
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;

      await db.query("DELETE FROM tasks WHERE id = ? AND user_id = ?", [id, userId]);
      return Response.json({ message: "Task berhasil dihapus" });
    } catch (dbErr) {
      const local = await readLocalTasks();
      const filtered = local.filter((t) => t.id !== id);
      await writeLocalTasks(filtered);
      return Response.json({ message: "Task berhasil dihapus (local fallback)" });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
