import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
async function main() {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password || password.length < 12) throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD (minimum 12 characters) in .env first.");

  const passwordHash = await bcrypt.hash(password, 12);
  const existingAdmin = await db.admin.findUnique({ where: { username } });
  if (existingAdmin) {
    await db.admin.update({ where: { id: existingAdmin.id }, data: { passwordHash } });
  } else {
    const legacyAdmin = await db.admin.findFirst({ orderBy: { createdAt: "asc" } });
    if (legacyAdmin) {
      await db.admin.update({ where: { id: legacyAdmin.id }, data: { username, passwordHash } });
    } else {
      await db.admin.create({ data: { username, passwordHash } });
    }
  }

  await db.profile.upsert({where:{id:"main"},update:{},create:{id:"main",name:"Muhammad Fauzan",headline:"Full Stack Developer / Software Engineer",location:"Indonesia",summary:"Saya merancang dan membangun aplikasi web dengan perhatian pada pengalaman pengguna dan kualitas teknis."}});
}
main().finally(()=>db.$disconnect());
