import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(req: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const type = form.get("type");

  if (!(file instanceof File) || (type !== "cv" && type !== "cover-letter")) {
    return NextResponse.json({ error: "Pilih file PDF yang valid." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Ukuran PDF harus di bawah 10 MB." }, { status: 400 });
  }

  if (!file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "Format dokumen harus berupa PDF." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return NextResponse.json({ error: "File yang dipilih bukan PDF yang valid." }, { status: 400 });
  }

  const cloudinaryCredentials = [
    process.env.CLOUDINARY_CLOUD_NAME,
    process.env.CLOUDINARY_API_KEY,
    process.env.CLOUDINARY_API_SECRET,
  ];
  const configuredCount = cloudinaryCredentials.filter(Boolean).length;

  if (configuredCount === 0 && process.env.NODE_ENV !== "production") {
    const uploadDirectory = path.join(process.cwd(), "public", "uploads", "documents");
    const filename = `${type}-${randomUUID()}.pdf`;
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, filename), bytes, { flag: "wx" });
    return NextResponse.json({ url: `/uploads/documents/${filename}`, storage: "local" });
  }

  if (configuredCount !== cloudinaryCredentials.length) {
    return NextResponse.json(
      { error: "Konfigurasi Cloudinary belum lengkap. Isi ketiga credential Cloudinary." },
      { status: 503 },
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  try {
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "fauzan-portfolio/documents",
          public_id: `${type}-${randomUUID()}.pdf`,
          resource_type: "raw",
          overwrite: false,
        },
        (error, uploaded) => {
          if (error) reject(error);
          else if (!uploaded?.secure_url) reject(new Error("Cloudinary tidak mengembalikan URL file."));
          else resolve({ secure_url: uploaded.secure_url });
        },
      );
      stream.end(bytes);
    });

    return NextResponse.json({ url: result.secure_url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Cloudinary error";
    console.error("Cloudinary PDF upload failed:", message);
    return NextResponse.json(
      { error: `Cloudinary gagal mengunggah PDF: ${message}` },
      { status: 502 },
    );
  }
}
