"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole } from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import { translate } from "@/lib/i18n";

export default function Login() {
  const { locale } = useLanguage();
  const t = (text: string) => translate(locale, text);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(t(data.error || "Username atau kata sandi tidak cocok."));
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError(t("Tidak dapat terhubung ke server. Silakan coba lagi."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container admin-login">
      <div className="login-topline"><Link href="/" className="login-back"><ArrowLeft size={15} /> {t("Kembali ke portfolio")}</Link><LanguageSwitcher /></div>
      <form onSubmit={submit} className="panel login-card">
        <div className="login-symbol"><LockKeyhole size={19} /></div>
        <p className="login-kicker">{t("AREA ADMINISTRATOR")}</p>
        <h1>{t("Selamat datang.")}</h1>
        <p className="login-description">{t("Masuk untuk mengelola profil, keahlian, dan proyek portfolio.")}</p>

        <label>
          <span className="label">{t("Username")}</span>
          <input className="field" type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required />
        </label>
        <label>
          <span className="label">{t("Kata sandi")}</span>
          <input className="field" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error && <p className="login-error" role="alert">{error}</p>}
        <button className="btn login-submit" disabled={busy}>
          {busy ? t("Memverifikasi...") : t("Masuk ke panel")}
          {!busy && <ArrowUpRight size={15} />}
        </button>
        <p className="login-footnote">{t("Akses terbatas untuk pengelola portfolio.")}</p>
      </form>
    </main>
  );
}
