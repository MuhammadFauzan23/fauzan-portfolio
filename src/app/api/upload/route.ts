import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILES = 20;
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_TOTAL_SIZE = 64 * 1024 * 1024;

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function detectImageFormat(bytes: Buffer) {
	if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return { extension: "jpg", mimeType: "image/jpeg" };
	}
	if (bytes.length >= 8 && bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
		return { extension: "png", mimeType: "image/png" };
	}
	if (bytes.length >= 6 && ["GIF87a", "GIF89a"].includes(bytes.subarray(0, 6).toString("ascii"))) {
		return { extension: "gif", mimeType: "image/gif" };
	}
	if (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") {
		return { extension: "webp", mimeType: "image/webp" };
	}
	if (bytes.length >= 12 && bytes.subarray(4, 8).toString("ascii") === "ftyp" && /^(avif|avis)$/.test(bytes.subarray(8, 12).toString("ascii"))) {
		return { extension: "avif", mimeType: "image/avif" };
	}
	if (bytes.length >= 2 && bytes.subarray(0, 2).toString("ascii") === "BM") {
		return { extension: "bmp", mimeType: "image/bmp" };
	}
	return null;
}

function uploadToCloudinary(bytes: Buffer) {
	return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
		const stream = cloudinary.uploader.upload_stream(
			{
				folder: "fauzan-portfolio",
				resource_type: "image",
				quality: "100",
				unique_filename: true,
			},
			(error, result) => {
				if (error) reject(error);
				else if (!result?.secure_url || !result.public_id) reject(new Error("Cloudinary tidak mengembalikan URL gambar."));
				else resolve({ secure_url: result.secure_url, public_id: result.public_id });
			},
		);
		stream.end(bytes);
	});
}

export async function POST(req: Request) {
	if (!(await getSession())) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	let form: FormData;
	try {
		form = await req.formData();
	} catch {
		return NextResponse.json({ error: "Data unggahan tidak dapat dibaca." }, { status: 400 });
	}

	const files = form.getAll("files").filter((entry): entry is File => entry instanceof File);
	if (files.length === 0) {
		return NextResponse.json({ error: "Pilih minimal satu gambar." }, { status: 400 });
	}
	if (files.length > MAX_FILES) {
		return NextResponse.json({ error: "Maksimal 20 gambar per upload." }, { status: 400 });
	}

	const totalSize = files.reduce((total, file) => total + file.size, 0);
	if (totalSize > MAX_TOTAL_SIZE) {
		return NextResponse.json({ error: "Total ukuran gambar per upload maksimal 64 MB." }, { status: 413 });
	}

	const prepared: { file: File; bytes: Buffer; extension: string }[] = [];
	for (const file of files) {
		if (file.size === 0 || file.size > MAX_FILE_SIZE) {
			return NextResponse.json({ error: `${file.name} harus berukuran maksimal 8 MB.` }, { status: 400 });
		}
		const bytes = Buffer.from(await file.arrayBuffer());
		const format = detectImageFormat(bytes);
		if (!format) {
			return NextResponse.json({ error: `${file.name} bukan gambar yang didukung. Gunakan JPEG, PNG, GIF, WebP, AVIF, atau BMP.` }, { status: 400 });
		}
		prepared.push({ file, bytes, extension: format.extension });
	}

	const cloudinaryCredentials = [
		process.env.CLOUDINARY_CLOUD_NAME,
		process.env.CLOUDINARY_API_KEY,
		process.env.CLOUDINARY_API_SECRET,
	];
	const configuredCount = cloudinaryCredentials.filter(Boolean).length;

	if (configuredCount === 0 && process.env.NODE_ENV !== "production") {
		const uploadDirectory = path.join(process.cwd(), "public", "uploads", "images");
		const savedFiles: string[] = [];
		try {
			await mkdir(uploadDirectory, { recursive: true });
			const localFiles = [];
			for (const item of prepared) {
				const filename = `${randomUUID()}.${item.extension}`;
				const destination = path.join(uploadDirectory, filename);
				await writeFile(destination, item.bytes, { flag: "wx" });
				savedFiles.push(destination);
				localFiles.push({ url: `/uploads/images/${filename}` });
			}
			return NextResponse.json({ files: localFiles, storage: "local" });
		} catch (error) {
			await Promise.all(savedFiles.map((filePath) => rm(filePath, { force: true })));
			console.error("Local image upload failed:", error instanceof Error ? error.message : "Unknown error");
			return NextResponse.json({ error: "Gagal menyimpan gambar secara lokal." }, { status: 500 });
		}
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

	const cloudinaryFiles: { url: string; publicId: string }[] = [];
	try {
		for (const item of prepared) {
			const result = await uploadToCloudinary(item.bytes);
			cloudinaryFiles.push({ url: result.secure_url, publicId: result.public_id });
		}
		return NextResponse.json({ files: cloudinaryFiles, storage: "cloudinary" });
	} catch (error) {
		await Promise.allSettled(cloudinaryFiles.map((file) => cloudinary.uploader.destroy(file.publicId, { resource_type: "image" })));
		const message = error instanceof Error ? error.message : "Unknown Cloudinary error";
		console.error("Cloudinary image upload failed:", message);
		return NextResponse.json({ error: `Cloudinary gagal mengunggah gambar: ${message}` }, { status: 502 });
	}
}
