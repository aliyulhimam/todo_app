import { db } from "@/lib/db";
import crypto from "crypto";

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { username, email, password } = body;

    if (!username || !email || !password) {
      return Response.json({ error: "Username, email, dan password harus diisi" }, { status: 400 });
    }

    if (password.length < 6) {
      return Response.json({ error: "Password minimal 6 karakter" }, { status: 400 });
    }

    const passwordHash = hashPassword(password);

    try {
      // insert without name column (name remains NULL for backward compatibility)
      await db.query(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
        [username, email.toLowerCase(), passwordHash]
      );
      return Response.json({ message: "Akun berhasil dibuat. Silakan login." });
    } catch (dbErr) {
      if (dbErr.code === "ER_DUP_ENTRY") {
        return Response.json({ error: "Username atau email sudah terdaftar" }, { status: 400 });
      }
      throw dbErr;
    }
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
