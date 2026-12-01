import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LanguageProvider } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";
import "sweetalert2/dist/sweetalert2.min.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale: Locale = (await cookies()).get("portfolio_locale")?.value === "en" ? "en" : "id";
  const siteUrl = getSiteUrl();
  const description = locale === "en"
    ? "Muhammad Fauzan's portfolio — Full Stack Developer and Software Engineer. Explore skills, projects, and digital solutions."
    : "Portfolio Muhammad Fauzan — Full Stack Developer dan Software Engineer. Jelajahi keahlian, proyek, dan pengalaman membangun solusi digital.";
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Muhammad Fauzan | Full Stack Developer",
      template: "%s | Muhammad Fauzan",
    },
    description,
    applicationName: "Fauzan Developer Portfolio",
    authors: [{ name: "Muhammad Fauzan", url: siteUrl }],
    creator: "Muhammad Fauzan",
    publisher: "Muhammad Fauzan",
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    openGraph: {
      title: "Muhammad Fauzan | Full Stack Developer",
      description: locale === "en" ? "Skills, projects, and professional profile of Muhammad Fauzan." : "Keahlian, proyek, dan profil profesional Muhammad Fauzan.",
      type: "website",
      url: siteUrl,
      siteName: "Muhammad Fauzan Portfolio",
      locale: locale === "en" ? "en_US" : "id_ID",
    },
    twitter: {
      card: "summary",
      title: "Muhammad Fauzan | Full Stack Developer",
      description: locale === "en" ? "Skills, projects, and professional profile of Muhammad Fauzan." : "Keahlian, proyek, dan profil profesional Muhammad Fauzan.",
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale: Locale = (await cookies()).get("portfolio_locale")?.value === "en" ? "en" : "id";
  return <html lang={locale}><body><LanguageProvider initialLocale={locale}>{children}</LanguageProvider></body></html>;
}
