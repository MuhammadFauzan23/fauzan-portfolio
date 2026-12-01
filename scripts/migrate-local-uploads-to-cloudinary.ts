import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";

const db = new PrismaClient();
const projectRoot = process.cwd();
const uploadsRoot = path.join(projectRoot, "public", "uploads");

type Reference =
	| { model: "profile"; id: string; field: "avatarUrl" | "resumeUrl" | "coverLetterUrl"; url: string }
	| { model: "project"; id: string; field: "coverUrl"; url: string }
	| { model: "projectImage"; id: string; field: "url"; url: string }
	| { model: "experience"; id: string; field: "companyLogoUrl"; url: string };

type Asset = {
	path: string;
	relativePath: string;
	resourceType: "image" | "raw";
	references: Reference[];
};

function isApplyMode() {
	const arguments_ = process.argv.slice(2);
	const apply = arguments_.includes("--apply");
	const dryRun = arguments_.includes("--dry-run");
	if (apply && dryRun) throw new Error("Pilih salah satu: --dry-run atau --apply.");
	if (arguments_.some((argument) => !["--apply", "--dry-run", "--help", "-h"].includes(argument))) {
		throw new Error("Argumen tidak dikenal. Gunakan --dry-run atau --apply.");
	}
	return apply;
}

function localUploadPath(value: string): { path: string; relativePath: string; resourceType: "image" | "raw" } | null {
	let parsed: URL;
	try {
		parsed = new URL(value, "http://localhost");
	} catch {
		return null;
	}

	if (parsed.origin !== "http://localhost" && !["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)) {
		return null;
	}

	let decodedPath: string;
	try {
		decodedPath = decodeURIComponent(parsed.pathname);
	} catch {
		return null;
	}

	const match = decodedPath.match(/^\/uploads\/(images|documents)\/([^/]+)$/);
	if (!match) return null;

	const folder = match[1];
	const filename = match[2];
	if (filename === "." || filename === ".." || filename.includes("\\")) return null;

	const absolutePath = path.resolve(uploadsRoot, folder, filename);
	const relativeToUploads = path.relative(uploadsRoot, absolutePath);
	if (relativeToUploads.startsWith("..") || path.isAbsolute(relativeToUploads)) return null;

	return {
		path: absolutePath,
		relativePath: path.join(folder, filename),
		resourceType: folder === "images" ? "image" : "raw",
	};
}

async function loadReferences() {
	const [profiles, projects, projectImages, experiences] = await Promise.all([
		db.profile.findMany(),
		db.project.findMany(),
		db.projectImage.findMany(),
		db.experience.findMany(),
	]);

	const references: Reference[] = [];
	for (const profile of profiles) {
		for (const field of ["avatarUrl", "resumeUrl", "coverLetterUrl"] as const) {
			const url = profile[field];
			if (url) references.push({ model: "profile", id: profile.id, field, url });
		}
	}
	for (const project of projects) {
		if (project.coverUrl) references.push({ model: "project", id: project.id, field: "coverUrl", url: project.coverUrl });
	}
	for (const image of projectImages) {
		references.push({ model: "projectImage", id: image.id, field: "url", url: image.url });
	}
	for (const experience of experiences) {
		if (experience.companyLogoUrl) references.push({ model: "experience", id: experience.id, field: "companyLogoUrl", url: experience.companyLogoUrl });
	}

	return { profiles, projects, projectImages, experiences, references };
}

async function collectAssets(references: Reference[]) {
	const assets = new Map<string, Asset>();
	const missingFiles: string[] = [];
	for (const reference of references) {
		const localFile = localUploadPath(reference.url);
		if (!localFile) continue;

		try {
			const fileInfo = await stat(localFile.path);
			if (!fileInfo.isFile()) {
				missingFiles.push(localFile.relativePath);
				continue;
			}
		} catch {
			missingFiles.push(localFile.relativePath);
			continue;
		}

		const current = assets.get(localFile.path) ?? {
			...localFile,
			references: [],
		};
		current.references.push(reference);
		assets.set(localFile.path, current);
	}

	if (missingFiles.length) {
		throw new Error(`Database merujuk file lokal yang tidak ditemukan: ${[...new Set(missingFiles)].join(", ")}`);
	}
	return [...assets.values()];
}

async function findUnreferencedFiles(assets: Asset[]) {
	const referenced = new Set(assets.map((asset) => path.resolve(asset.path)));
	const unreferenced: string[] = [];
	for (const folder of ["images", "documents"]) {
		const folderPath = path.join(uploadsRoot, folder);
		let entries;
		try {
			entries = await readdir(folderPath, { withFileTypes: true });
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
			throw error;
		}
		for (const entry of entries) {
			if (!entry.isFile()) continue;
			const filePath = path.resolve(folderPath, entry.name);
			if (!referenced.has(filePath)) unreferenced.push(path.join(folder, entry.name));
		}
	}
	return unreferenced;
}

async function writeBackupSnapshot(snapshot: Awaited<ReturnType<typeof loadReferences>>) {
	const backupDirectory = path.join(projectRoot, "backups");
	await mkdir(backupDirectory, { recursive: true });
	const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
	const backupPath = path.join(backupDirectory, `uploads-migration-${timestamp}.json`);
	await writeFile(
		backupPath,
		JSON.stringify(
			{
				createdAt: new Date().toISOString(),
				note: "Snapshot tabel yang akan disentuh migrasi; bukan pengganti backup PostgreSQL penuh.",
				profiles: snapshot.profiles,
				projects: snapshot.projects,
				projectImages: snapshot.projectImages,
				experiences: snapshot.experiences,
			},
			null,
			2,
		),
		{ flag: "wx" },
	);
	return backupPath;
}

async function uploadAsset(asset: Asset) {
	const bytes = await readFile(asset.path);
	const digest = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
	const extension = path.extname(asset.path);
	const stem = path.basename(asset.path, extension);
	const folder = asset.resourceType === "image" ? "fauzan-portfolio" : "fauzan-portfolio/documents";
	const publicId = `${stem}-${digest}${asset.resourceType === "raw" ? extension : ""}`;
	const result = await cloudinary.uploader.upload(asset.path, {
		folder,
		public_id: publicId,
		resource_type: asset.resourceType,
		unique_filename: false,
		use_filename: false,
		overwrite: true,
		invalidate: true,
	});

	if (!result.secure_url || !result.public_id) {
		throw new Error(`Cloudinary tidak mengembalikan URL valid untuk ${asset.relativePath}.`);
	}
	return { url: result.secure_url, publicId: result.public_id };
}

async function updateReference(reference: Reference, url: string, publicId: string) {
	await db.$transaction(async (transaction) => {
		let updated;
		switch (reference.model) {
			case "profile":
				updated = await transaction.profile.updateMany({
					where: { id: reference.id, [reference.field]: reference.url },
					data: { [reference.field]: url },
				});
				break;
			case "project":
				updated = await transaction.project.updateMany({
					where: { id: reference.id, coverUrl: reference.url },
					data: { coverUrl: url },
				});
				break;
			case "projectImage":
				updated = await transaction.projectImage.updateMany({
					where: { id: reference.id, url: reference.url },
					data: { url, publicId },
				});
				break;
			case "experience":
				updated = await transaction.experience.updateMany({
					where: { id: reference.id, companyLogoUrl: reference.url },
					data: { companyLogoUrl: url },
				});
				break;
		}
		if (updated.count !== 1) {
			throw new Error(`Referensi ${reference.model}.${reference.field} (${reference.id}) berubah selama migrasi; tidak diperbarui.`);
		}
	});
}

async function main() {
	if (process.argv.includes("--help") || process.argv.includes("-h")) {
		console.log("Usage: npm run migrate:uploads -- [--dry-run | --apply]");
		console.log("Dry-run is the default. --apply uploads files and updates matching database URLs.");
		return;
	}

	const apply = isApplyMode();
	const snapshot = await loadReferences();
	const assets = await collectAssets(snapshot.references);
	const unreferencedFiles = await findUnreferencedFiles(assets);
	const imageCount = assets.filter((asset) => asset.resourceType === "image").length;
	const documentCount = assets.filter((asset) => asset.resourceType === "raw").length;

	console.log(`Aset lokal yang direferensikan: ${assets.length} (${imageCount} gambar, ${documentCount} PDF/dokumen).`);
	console.log(`Referensi database yang akan diperbarui: ${assets.reduce((total, asset) => total + asset.references.length, 0)}.`);
	console.log(
		`Baris database yang diperiksa: ${snapshot.profiles.length} profil, ${snapshot.projects.length} proyek, ${snapshot.projectImages.length} gambar proyek, ${snapshot.experiences.length} pengalaman.`,
	);
	if (unreferencedFiles.length) {
		console.log(`File lokal tidak direferensikan dan tidak disentuh (${unreferencedFiles.length}): ${unreferencedFiles.join(", ")}`);
	}
	if (!assets.length && snapshot.references.length === 0) {
		console.log("PERHATIAN: tabel portfolio yang diperiksa tidak memiliki data. Pastikan .env menunjuk ke database sumber yang benar.");
	} else if (!assets.length) {
		console.log("Tidak ada URL /uploads lokal yang cocok. Pastikan database yang dipilih berisi URL lokal yang akan dimigrasikan.");
	}
	if (!apply) {
		for (const asset of assets) console.log(`  ${asset.relativePath} (${asset.references.length} referensi)`);
		console.log("Dry-run selesai. Tidak ada unggahan atau perubahan database. Jalankan dengan --apply untuk meneruskan.");
		return;
	}
	if (!assets.length) {
		console.log("Tidak ada URL /uploads lokal yang perlu dimigrasikan.");
		return;
	}

	const credentials = [
		process.env.CLOUDINARY_CLOUD_NAME,
		process.env.CLOUDINARY_API_KEY,
		process.env.CLOUDINARY_API_SECRET,
	];
	if (credentials.some((value) => !value)) {
		throw new Error("Isi CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di .env.");
	}

	const backupPath = await writeBackupSnapshot(snapshot);
	console.log(`Snapshot database dibuat sebelum perubahan: ${path.relative(projectRoot, backupPath)}`);

	cloudinary.config({
		cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
		api_key: process.env.CLOUDINARY_API_KEY,
		api_secret: process.env.CLOUDINARY_API_SECRET,
	});
	await cloudinary.api.ping();

	let uploadedAssets = 0;
	let updatedReferences = 0;
	for (const asset of assets) {
		const uploaded = await uploadAsset(asset);
		for (const reference of asset.references) {
			await updateReference(reference, uploaded.url, uploaded.publicId);
			updatedReferences += 1;
		}
		uploadedAssets += 1;
		console.log(`Berhasil: ${asset.relativePath} -> ${uploaded.url}`);
	}

	const verification = await loadReferences();
	const remaining = verification.references
		.map((reference) => ({ reference, local: localUploadPath(reference.url) }))
		.filter((item) => item.local);
	if (remaining.length) {
		throw new Error(`Verifikasi gagal: masih ada ${remaining.length} referensi URL lokal pada kolom yang dimigrasikan.`);
	}

	console.log(`Migrasi selesai dan terverifikasi: ${uploadedAssets} file, ${updatedReferences} referensi database.`);
	console.log("File di public/uploads tetap dipertahankan. Hapus hanya setelah verifikasi manual dan backup aman.");
}

main()
	.catch((error: unknown) => {
		console.error("Migrasi gagal:", error instanceof Error ? error.message : error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await db.$disconnect();
	});
