import { NextResponse } from "next/server"; import bcrypt from "bcryptjs"; import { db } from "@/lib/db"; import { createSession } from "@/lib/auth";
export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    if (typeof username !== "string" || typeof password !== "string") {
      return NextResponse.json({ error: "Username dan kata sandi wajib diisi." }, { status: 400 });
    }

    const admin = await db.admin.findUnique({ where: { username: username.trim().toLowerCase() } });
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return NextResponse.json({ error: "Username atau kata sandi salah." }, { status: 401 });
    }

    await createSession(admin.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json({ error: "Tidak dapat memproses login." }, { status: 500 });
  }
}
