import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

function parseMonth(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1));
}

function optionalText(value: unknown, maxLength = 500): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

function parseExperience(body: Record<string, unknown>) {
  const title = optionalText(body.title, 160);
  const company = optionalText(body.company, 160);
  const startDate = parseMonth(body.startDate);
  const current = body.current === true;
  const endDate = current ? null : parseMonth(body.endDate);
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 10000) : "";
  const skills = Array.isArray(body.skills)
    ? [...new Set(body.skills.filter((skill): skill is string => typeof skill === "string").map((skill) => skill.trim()).filter(Boolean))].slice(0, 30)
    : [];
  const companyUrl = optionalText(body.companyUrl, 500);
  const validCompanyUrl = companyUrl && /^https?:\/\//i.test(companyUrl) ? companyUrl : null;
  const companyLogoUrl = optionalText(body.companyLogoUrl, 500);
  const validCompanyLogoUrl = companyLogoUrl && /^https?:\/\//i.test(companyLogoUrl) ? companyLogoUrl : (companyLogoUrl?.startsWith("/") ? companyLogoUrl : null);

  if (!title || !company || !startDate) {
    return { error: "Jabatan, nama perusahaan, dan tanggal mulai wajib diisi." } as const;
  }
  if (!current && !endDate) {
    return { error: "Isi tanggal selesai atau tandai masih bekerja di sini." } as const;
  }
  if (endDate && endDate < startDate) {
    return { error: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai." } as const;
  }

  return {
    data: {
      title,
      company,
      employmentType: optionalText(body.employmentType, 80),
      location: optionalText(body.location, 160),
      locationType: optionalText(body.locationType, 80),
      startDate,
      endDate,
      current,
      description,
      skills,
      companyUrl: validCompanyUrl,
      companyLogoUrl: validCompanyLogoUrl,
      sortOrder: Number.isInteger(body.sortOrder) ? Number(body.sortOrder) : 0,
    },
  } as const;
}

export async function GET() {
  const experiences = await db.experience.findMany({
    orderBy: [{ current: "desc" }, { startDate: "desc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json(experiences);
}

export async function POST(request: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = parseExperience(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const experience = await db.experience.create({ data: parsed.data });
  return NextResponse.json(experience, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  if (typeof body.id !== "string" || !body.id) {
    return NextResponse.json({ error: "ID pengalaman kerja wajib disertakan." }, { status: 400 });
  }

  const parsed = parseExperience(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const experience = await db.experience.update({ where: { id: body.id }, data: parsed.data });
  return NextResponse.json(experience);
}

export async function DELETE(request: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body) || typeof (body as { id?: unknown }).id !== "string" || !(body as { id: string }).id) {
    return NextResponse.json({ error: "ID pengalaman kerja wajib disertakan." }, { status: 400 });
  }

  await db.experience.delete({ where: { id: (body as { id: string }).id } });
  return NextResponse.json({ ok: true });
}
