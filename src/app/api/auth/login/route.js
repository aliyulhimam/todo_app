import { db } from "@/lib/db";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { username, password } = body;

    if (!username || !password) {
      return Response.json({ error: "Username dan password harus diisi" }, { status: 400 });
    }

    const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [username]);

    if (!rows || rows.length === 0) {
      return Response.json({ error: "Email atau password salah" }, { status: 401 });
    }

    const user = rows[0];
    const passwordHash = hashPassword(password);

    if (user.password_hash !== passwordHash) {
      return Response.json({ error: "Email atau password salah" }, { status: 401 });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user.id, username: user.username, name: user.name }, JWT_SECRET, {
      expiresIn: "7d",
    });

    return Response.json({
      message: "Login berhasil",
      token,
      user: { id: user.id, username: user.username, name: user.name },
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
