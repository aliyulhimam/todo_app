import { db } from "@/lib/db";
import fs from "fs/promises";
import path from "path";
import jwt from "jsonwebtoken";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "meetings.json");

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

async function readLocal() {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    return JSON.parse(raw || "[]");
  } catch (e) {
    return [];
  }
}

async function writeLocal(items) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function GET(req) {
  try {
    try { await db.query("ALTER TABLE meetings ADD COLUMN IF NOT EXISTS user_id INT NULL"); } catch (e) {}
    const token = getTokenFromReq(req);
    if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const payload = verifyToken(token);
    if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
    const userId = payload.id;

    const [rows] = await db.query("SELECT * FROM meetings WHERE user_id = ? ORDER BY date ASC, time ASC", [userId]);
    return Response.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    try {
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;
      const local = await readLocal();
      const filtered = Array.isArray(local) ? local.filter((m) => m.userId === userId) : [];
      return Response.json(filtered);
    } catch (e) {
      return Response.json({ error: error.message }, { status: 500 });
    }
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { title, date, time, description } = body;
    if (!title || !date || !time) {
      return Response.json({ error: "Judul, tanggal, dan waktu harus diisi" }, { status: 400 });
    }

    try {
      try { await db.query("ALTER TABLE meetings ADD COLUMN IF NOT EXISTS user_id INT NULL"); } catch (e) {}
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;

      await db.query(
        "INSERT INTO meetings (title, date, time, description, user_id) VALUES (?, ?, ?, ?, ?)",
        [title, date, time, description || null, userId]
      );
      return Response.json({ message: "Meeting ditambahkan" });
    } catch (dbErr) {
      const local = await readLocal();
      const newItem = { id: Date.now(), title, date, time, description: description || "", userId: null };
      try {
        const token = getTokenFromReq(req);
        if (token) {
          const payload = verifyToken(token);
          if (payload) newItem.userId = payload.id;
        }
      } catch (e) {}
      local.push(newItem);
      await writeLocal(local);
      return Response.json({ message: "Meeting ditambahkan (local fallback)" });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, title, date, time, description } = body;
    if (!id) return Response.json({ error: "Missing id" }, { status: 400 });

    try {
      try { await db.query("ALTER TABLE meetings ADD COLUMN IF NOT EXISTS user_id INT NULL"); } catch (e) {}
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;

      const clauses = [];
      const params = [];
      if (typeof title !== "undefined") { clauses.push("title = ?"); params.push(title); }
      if (typeof date !== "undefined") { clauses.push("date = ?"); params.push(date); }
      if (typeof time !== "undefined") { clauses.push("time = ?"); params.push(time); }
      if (typeof description !== "undefined") { clauses.push("description = ?"); params.push(description || null); }

      if (clauses.length > 0) {
        const sql = `UPDATE meetings SET ${clauses.join(", ")} WHERE id = ? AND user_id = ?`;
        params.push(id, userId);
        await db.query(sql, params);
      }
      return Response.json({ message: "Meeting diperbarui" });
    } catch (dbErr) {
      const local = await readLocal();
      const updated = local.map((m) => (m.id === id ? { ...m, ...(typeof title !== 'undefined' ? { title } : {}), ...(typeof date !== 'undefined' ? { date } : {}), ...(typeof time !== 'undefined' ? { time } : {}), ...(typeof description !== 'undefined' ? { description } : {}) } : m));
      await writeLocal(updated);
      return Response.json({ message: "Meeting diperbarui (local fallback)" });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const body = await req.json();
    const { id } = body;
    if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
    try {
      try { await db.query("ALTER TABLE meetings ADD COLUMN IF NOT EXISTS user_id INT NULL"); } catch (e) {}
      const token = getTokenFromReq(req);
      if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
      const payload = verifyToken(token);
      if (!payload) return Response.json({ error: "Invalid token" }, { status: 401 });
      const userId = payload.id;

      await db.query("DELETE FROM meetings WHERE id = ? AND user_id = ?", [id, userId]);
      return Response.json({ message: "Meeting dihapus" });
    } catch (dbErr) {
      const local = await readLocal();
      const filtered = local.filter((m) => m.id !== id);
      await writeLocal(filtered);
      return Response.json({ message: "Meeting dihapus (local fallback)" });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
