import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
	const profile = await db.profile.findUnique({ where: { id: "main" } });
	return NextResponse.json(profile);
}

export async function PUT(req: Request) {
	if (!(await getSession())) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	try {
		const data = await req.json();
		const allowed = {
			name: data.name ?? "",
			headline: data.headline ?? "",
			location: data.location ?? "",
			email: data.email ?? "",
			phone: data.phone ?? "",
			summary: data.summary ?? "",
			summaryEn: data.summaryEn ?? "",
			about: data.about ?? "",
			aboutEn: data.aboutEn ?? "",
			aboutTitle: data.aboutTitle ?? "Teknologi yang baik",
			aboutTitleEn: data.aboutTitleEn ?? "",
			aboutHighlight: data.aboutHighlight ?? "memudahkan hal rumit.",
			aboutHighlightEn: data.aboutHighlightEn ?? "",
			avatarUrl: data.avatarUrl || null,
			avatarShape: ["arch", "circle", "rounded", "square"].includes(data.avatarShape) ? data.avatarShape : "arch",
			avatarSize: Math.min(100, Math.max(50, Number(data.avatarSize) || 78)),
			avatarPositionX: Math.min(100, Math.max(0, Number(data.avatarPositionX) || 50)),
			avatarPositionY: Math.min(100, Math.max(0, Number(data.avatarPositionY) || 36)),
			avatarZoom: Math.min(180, Math.max(100, Number(data.avatarZoom) || 100)),
			resumeUrl: data.resumeUrl || null,
			coverLetterUrl: data.coverLetterUrl || null,
			githubUrl: data.githubUrl || null,
			linkedinUrl: data.linkedinUrl || null,
		};

		const profile = await db.profile.upsert({
			where: { id: "main" },
			create: { id: "main", ...allowed },
			update: allowed,
		});

		return NextResponse.json(profile);
	} catch (error) {
		console.error("Profile update failed:", error);
		const detail = error instanceof Error ? error.message : "Unknown profile update error.";
		return NextResponse.json(
			{ error: process.env.NODE_ENV === "production" ? "Unable to save profile." : detail },
			{ status: 500 },
		);
	}
}
