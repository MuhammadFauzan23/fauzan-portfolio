import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

type TranslationRequest = {
  texts?: unknown;
  source?: unknown;
  target?: unknown;
};

type GoogleTranslateResponse = {
  data?: {
    translations?: Array<{ translatedText?: string }>;
  };
  error?: { message?: string };
};

export async function POST(request: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Terjemahan otomatis belum dikonfigurasi. Tambahkan GOOGLE_TRANSLATE_API_KEY pada file .env." },
      { status: 503 },
    );
  }

  let body: TranslationRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const { texts, source = "id", target = "en" } = body;
  if (!Array.isArray(texts) || texts.length === 0 || texts.length > 10) {
    return NextResponse.json({ error: "Kirim 1 sampai 10 teks untuk diterjemahkan." }, { status: 400 });
  }
  if (source !== "id" || target !== "en") {
    return NextResponse.json({ error: "Saat ini penerjemahan hanya mendukung Bahasa Indonesia ke English." }, { status: 400 });
  }
  if (texts.some((text) => typeof text !== "string" || text.length > 5000)
    || texts.reduce((total, text) => total + (typeof text === "string" ? text.length : 0), 0) > 20000) {
    return NextResponse.json({ error: "Teks tidak valid atau melebihi batas ukuran." }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: texts, source, target, format: "text" }),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      },
    );

    const result = await response.json() as GoogleTranslateResponse;
    if (!response.ok) {
      console.error("Google Translate request failed with status", response.status);
      return NextResponse.json(
        { error: response.status === 403
          ? "Google Translate menolak permintaan. Periksa API key, billing, dan izin Cloud Translation API."
          : "Layanan terjemahan sedang gagal. Coba lagi nanti." },
        { status: 502 },
      );
    }

    const translations = result.data?.translations?.map((item) => item.translatedText);
    if (!translations || translations.length !== texts.length || translations.some((text) => typeof text !== "string")) {
      return NextResponse.json({ error: "Layanan terjemahan mengembalikan hasil yang tidak lengkap." }, { status: 502 });
    }

    return NextResponse.json({ translations });
  } catch (error) {
    const isTimeout = error instanceof DOMException && error.name === "TimeoutError";
    return NextResponse.json(
      { error: isTimeout ? "Layanan terjemahan terlalu lama merespons. Coba lagi." : "Tidak dapat terhubung ke layanan terjemahan." },
      { status: 502 },
    );
  }
}
