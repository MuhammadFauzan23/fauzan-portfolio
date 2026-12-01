import Link from "next/link";
import { cookies } from "next/headers";
import type { CSSProperties } from "react";
import { db } from "@/lib/db";
import { TechIcon } from "@/components/TechIcon";
import { LanguageSwitcher } from "@/components/LanguageProvider";
import { PortfolioEffects } from "@/components/PortfolioEffects";
import { ProjectCollection } from "@/components/ProjectCollection";
import { ExperienceDescription } from "@/components/ExperienceDescription";
import { ExperienceCollection } from "@/components/ExperienceCollection";
import { ProjectCoverImage } from "@/components/ProjectCoverImage";
import { getProjectImageSources } from "@/lib/project-images";
import { safeExternalUrl } from "@/lib/project-links";
import { translate, type Locale } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/seo";
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Code2, ExternalLink,
  FileText, Github, Linkedin, Mail, MapPin,
} from "lucide-react";

export const dynamic = "force-dynamic";

function safeImageUrl(value: string | null | undefined) {
  if (!value?.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function isPlaceholderText(value: string | null | undefined) {
  return !value?.trim() || /^(test|testing|placeholder)$/i.test(value.trim());
}

export default async function Home() {
  const locale: Locale = (await cookies()).get("portfolio_locale")?.value === "en" ? "en" : "id";
  const t = (text: string) => translate(locale, text);
  const [savedProfile, skills, projects, experiences] = await Promise.all([
    db.profile.findUnique({ where: { id: "main" } }),
    db.skill.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    db.project.findMany({
      include: { images: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    db.experience.findMany({
      orderBy: [{ current: "desc" }, { startDate: "desc" }, { sortOrder: "asc" }],
    }),
  ]);

  const profile = savedProfile ?? {
    name: "Muhammad Fauzan",
    headline: "Full Stack Developer / Software Engineer",
    location: "Indonesia",
    summary: t("Saya merancang dan membangun aplikasi web dengan perhatian pada pengalaman pengguna dan kualitas teknis."),
    summaryEn: t("Saya merancang dan membangun aplikasi web dengan perhatian pada pengalaman pengguna dan kualitas teknis."),
    about: "",
    aboutEn: "",
    aboutTitle: "Teknologi yang baik",
    aboutTitleEn: "Good technology",
    aboutHighlight: "memudahkan hal rumit.",
    aboutHighlightEn: "makes complex things simple.",
    avatarUrl: null,
    avatarShape: "arch",
    avatarSize: 78,
    avatarPositionX: 50,
    avatarPositionY: 36,
    avatarZoom: 100,
    email: "",
    githubUrl: null,
    linkedinUrl: null,
    resumeUrl: null,
    coverLetterUrl: null,
  };
  const githubUrl = safeExternalUrl(profile.githubUrl);
  const linkedinUrl = safeExternalUrl(profile.linkedinUrl);
  const summary = locale === "en"
    ? profile.summaryEn?.trim() || t(profile.summary)
    : profile.summary;
  const aboutSource = locale === "en" ? profile.aboutEn : profile.about;
  const about = isPlaceholderText(aboutSource)
    ? t("Saya percaya pengalaman digital yang baik bermula dari memahami kebutuhan, menyederhanakan proses, lalu membangun solusi yang andal.")
    : aboutSource;
  const aboutTitle = locale === "en" ? profile.aboutTitleEn?.trim() || t(profile.aboutTitle) : profile.aboutTitle;
  const aboutHighlight = locale === "en" ? profile.aboutHighlightEn?.trim() || t(profile.aboutHighlight) : profile.aboutHighlight;
  const softSkills = skills.filter((skill) => skill.category === "Soft Skills");
  const technicalSkills = skills.filter((skill) => skill.category !== "Soft Skills");
  const categories = [...new Set(technicalSkills.map((skill) => skill.category))];
  const initials = profile.name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: getSiteUrl(),
    jobTitle: profile.headline,
    description: summary,
    address: { "@type": "PostalAddress", addressCountry: "Indonesia", addressLocality: profile.location },
    ...(profile.avatarUrl ? { image: profile.avatarUrl } : {}),
    ...(profile.email ? { email: profile.email } : {}),
    ...(githubUrl ? { sameAs: [githubUrl, ...(linkedinUrl ? [linkedinUrl] : [])] } : linkedinUrl ? { sameAs: [linkedinUrl] } : {}),
  };

  return (
    <main className="portfolio-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, "\\u003c") }} />
      <PortfolioEffects />
      <header className="site-header">
        <nav className="nav-wrap" aria-label={t("Navigasi utama")}>
          <Link href="#beranda" className="brand-mark" aria-label={`${profile.name}, ${t("beranda")}`}>mf<span>.</span></Link>
          <div className="nav-links">
            <a href="#tentang">{t("Tentang")}</a>
            {experiences.length > 0 && <a href="#pengalaman">{t("Pengalaman")}</a>}
            <a href="#keahlian">{t("Keahlian")}</a>
            <a href="#proyek">{t("Proyek")}</a>
          </div>
          <div className="header-actions"><LanguageSwitcher /><a className="header-contact" href="#kontak">{t("Mari terhubung")} <ArrowUpRight size={14} /></a></div>
        </nav>
      </header>

      <section className="hero section-wrap" id="beranda">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> {t("PORTFOLIO DIGITAL")} <span className="eyebrow-divider">/</span> {profile.location}</div>
          <h1>{t("Membangun")}<br /><span className="hero-title-second">{t("solusi digital")}<span className="hero-period">.</span></span></h1>
          <p className="hero-lead">{t("Saya")} <strong>{profile.name}</strong>, <span>{profile.headline}</span>. {summary}</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#proyek">{t("Jelajahi proyek")} <ArrowDownRight size={16} /></a>
            {profile.email && <a className="button button-light" href={`mailto:${profile.email}`}><Mail size={16} /> {t("Hubungi saya")}</a>}
          </div>
          <div className="social-row">
            {githubUrl && <a href={githubUrl} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>}
            {linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>}
            <span><MapPin size={15} /> {profile.location}</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className={`portrait-stage${profile.avatarUrl ? "" : " is-empty"}`}>
            <div className="portrait-orbit" aria-hidden="true" />
            <div
              className={`portrait-frame portrait-shape-${profile.avatarShape}`}
              style={{
                "--portrait-width": `${profile.avatarSize}%`,
                "--portrait-height": `${Math.round(profile.avatarSize * 410 / 78)}px`,
              } as CSSProperties}
            >
              {profile.avatarUrl ? (
                <>
                  <img
                    src={profile.avatarUrl}
                    alt={`Foto ${profile.name}`}
                    className="portrait-image"
                    style={{
                      objectPosition: `${profile.avatarPositionX}% ${profile.avatarPositionY}%`,
                      transform: `scale(${profile.avatarZoom / 100})`,
                    }}
                  />
                  <div className="portrait-scan" aria-hidden="true" />
                </>
              ) : (
                <div className="portrait-placeholder" role="img" aria-label={`${t("Foto profil")} ${profile.name} ${locale === "en" ? "has not been uploaded" : "belum diunggah"}`}>
                  <div className="portrait-placeholder-grid" aria-hidden="true" />
                  <span className="portrait-placeholder-initials">{initials || "MF"}</span>
                  <span className="portrait-placeholder-label">{t("FOTO PROFIL")}</span>
                  <span className="portrait-placeholder-hint">{t("UNGGAH MELALUI PANEL ADMIN")}</span>
                </div>
              )}
              <div className="portrait-id"><span>{initials || "MF"} / 001</span><span>PERSONAL BRAND</span></div>
              <i className="portrait-corner corner-top-left" aria-hidden="true" />
              <i className="portrait-corner corner-top-right" aria-hidden="true" />
              <i className="portrait-corner corner-bottom-left" aria-hidden="true" />
              <i className="portrait-corner corner-bottom-right" aria-hidden="true" />
              <div className="portrait-caption">
                <span>{t("IDENTITAS DIGITAL")}</span>
                <strong>{profile.name}</strong>
                <span>{profile.headline}</span>
              </div>
            </div>
            <div className="portrait-floating portrait-floating-top"><span>01 / PROFILE</span><strong>PORTFOLIO DIGITAL</strong></div>
            <div className="portrait-floating portrait-floating-side"><span className="status-dot" /> {profile.location.toUpperCase()}</div>
          </div>
        </div>
        <a className="scroll-cue" href="#tentang"><span>{t("GULIR UNTUK MENJELAJAH")}</span><ArrowDown size={14} /></a>
      </section>

      <section className="intro-band" id="tentang">
        <div className="section-wrap intro-grid">
          <div><p className="section-kicker">{t("01 / TENTANG SAYA")}</p><h2>{aboutTitle}{aboutHighlight && <><br /><em>{aboutHighlight}</em></>}</h2></div>
          <div className="intro-content">
            <p>{about}</p>
            {softSkills.length > 0 && (
              <div className="about-soft-skills" aria-label={t("Soft Skills")}>
                <p>{t("SOFT SKILLS")}</p>
                <div>
                  {softSkills.map((skill) => (
                    <span className="about-soft-skill" key={skill.id}>
                      <TechIcon slug={skill.iconSlug} size={15} />
                      {t(skill.name)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {experiences.length > 0 && (
        <section className="section-wrap experience-section" id="pengalaman">
          <div className="section-heading">
            <div><p className="section-kicker">{t("02 / PENGALAMAN")}</p><h2>{t("Perjalanan profesional")}<span>.</span></h2></div>
            <p className="section-aside">{t("Pengalaman dan kontribusi saya")}<br />{t("dalam membangun produk digital.")}</p>
          </div>
          <ExperienceCollection
            total={experiences.length}
            label={t("Koleksi pengalaman kerja")}
            previousLabel={t("Pengalaman sebelumnya")}
            nextLabel={t("Pengalaman berikutnya")}
          >
            {experiences.map((item) => {
              const start = new Date(item.startDate);
              const end = item.endDate ? new Date(item.endDate) : null;
              const formatDate = (date: Date) => date.toLocaleDateString(locale === "en" ? "en-US" : "id-ID", { month: "short", year: "numeric", timeZone: "UTC" });
              const companyUrl = safeExternalUrl(item.companyUrl);
              const uploadedLogo = safeImageUrl(item.companyLogoUrl);
              let companyLogo = uploadedLogo;
              if (!companyLogo && companyUrl) {
                try {
                  const companyHost = new URL(companyUrl).hostname;
                  companyLogo = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(companyHost)}&sz=128`;
                } catch {
                  companyLogo = null;
                }
              }
              return (
                <article className="experience-card" key={item.id}>
                  <span className="experience-timeline-dot" aria-hidden="true" />
                  <div className="experience-card-heading">
                    {companyLogo ? (
                      <img src={companyLogo} alt="" className="experience-company-logo" />
                    ) : (
                      <div className="experience-company-logo experience-company-logo-fallback" aria-hidden="true">
                        {item.company.trim().slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="experience-company">{companyUrl ? <a href={companyUrl} target="_blank" rel="noreferrer">{item.company} <ExternalLink size={12} /></a> : item.company}</p>
                      <h3>{item.title}</h3>
                    </div>
                    {item.current && <span className="experience-current"><span className="status-dot" />{t("Saat ini")}</span>}
                  </div>
                  <p className="experience-meta">
                    {[item.employmentType && t(item.employmentType), `${formatDate(start)} — ${item.current ? t("Sekarang") : end ? formatDate(end) : ""}`, item.locationType && t(item.locationType), item.location].filter(Boolean).join(" · ")}
                  </p>
                  {item.description && <ExperienceDescription description={item.description} locale={locale} />}
                  {item.skills.length > 0 && <div className="experience-tags" aria-label={t("Keahlian terkait")}>
                    {item.skills.map((name) => <span key={name}>{name}</span>)}
                  </div>}
                </article>
              );
            })}
          </ExperienceCollection>
        </section>
      )}

      <section className="section-wrap expertise-section" id="keahlian">
        <div className="section-heading">
          <div><p className="section-kicker">{t(experiences.length > 0 ? "03 / KEAHLIAN" : "02 / KEAHLIAN")}</p><h2>{t("Teknologi yang saya gunakan")}<span>.</span></h2></div>
          <p className="section-aside">{t("Perangkat kerja untuk mengubah")}<br />{t("ide menjadi aplikasi yang berguna.")}</p>
        </div>
        {categories.length > 0 ? (
          <div className="skill-groups">
            {categories.map((category) => (
              <div className="skill-group" key={category}>
                <h3>{t(category)}</h3>
                <div className="skill-list">
                  {technicalSkills.filter((skill) => skill.category === category).map((skill) => (
                    <div className="skill-chip" key={skill.id}>
                      <span className="skill-icon"><TechIcon slug={skill.iconSlug} size={20} /></span>
                      <span>{skill.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-note">{t("Keahlian akan ditampilkan di sini setelah ditambahkan melalui panel admin.")}</div>
        )}
      </section>

      <section className="work-section" id="proyek">
        <div className="section-wrap">
          <div className="section-heading">
            <div><p className="section-kicker">{t(experiences.length > 0 ? "04 / PILIHAN KARYA" : "03 / PILIHAN KARYA")}</p><h2>{t("Proyek yang pernah dibangun")}<span>.</span></h2></div>
            <p className="section-aside">{t("Kumpulan karya dan solusi")}<br />{t("yang dikelola langsung dari panel admin.")}</p>
          </div>
          {projects.length > 0 ? (
            <ProjectCollection
              total={projects.length}
              label={t("Koleksi proyek")}
              previousLabel={t("Proyek sebelumnya")}
              nextLabel={t("Proyek berikutnya")}
            >
              {projects.map((project, index) => {
                const coverSources = getProjectImageSources(project.coverUrl, project.images);
                const liveUrl = safeExternalUrl(project.liveUrl);
                const repoUrl = safeExternalUrl(project.repoUrl);
                return (
                  <article className="project-card" key={project.id}>
                    <Link className="project-media-link" href={`/projects/${project.slug}`} aria-label={`${t("Lihat detail")}: ${project.title}`}>
                      <div className="project-media">
                        {coverSources.length > 0 ? (
                          <ProjectCoverImage
                            sources={coverSources}
                            alt={`Pratinjau ${project.title}`}
                            className="project-cover-image"
                            fallbackLabel={t("Pratinjau gambar tidak tersedia")}
                          />
                        ) : <div className="project-placeholder"><Code2 size={34} /><span>PROYEK / {String(index + 1).padStart(2, "0")}</span></div>}
                        <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
                      </div>
                    </Link>
                    <div className="project-body">
                      <div className="project-meta">{t(project.featured ? "PROYEK UNGGULAN" : "PROYEK")}{project.role && <><span>·</span>{project.role}</>}</div>
                      <h3><Link href={`/projects/${project.slug}`}>{t(project.title)}</Link></h3>
                      <p>{t(project.summary)}</p>
                      {project.technologies.length > 0 && <div className="project-tags">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>}
                      <div className="project-footer">
                        <Link className="project-detail-link" href={`/projects/${project.slug}`}>{t("Lihat detail")} <ArrowRight size={14} /></Link>
                        <div>
                          {liveUrl && <a href={liveUrl} target="_blank" rel="noreferrer" aria-label={`Buka ${project.title}`}><ExternalLink size={16} /></a>}
                          {repoUrl && <a href={repoUrl} target="_blank" rel="noreferrer" aria-label={`Buka repositori ${project.title}`}><Github size={16} /></a>}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </ProjectCollection>
          ) : (
            <div className="empty-note project-empty"><span className="empty-code">{"{ ... }"}</span><div><strong>{t("Ruang untuk karya berikutnya.")}</strong><p>{t("Proyek yang dipublikasikan akan tampil di sini. Kelola cerita, teknologi, dan gambar proyek melalui panel admin.")}</p></div></div>
          )}
        </div>
      </section>

      <section className="contact-section" id="kontak">
        <div className="section-wrap contact-inner">
          <p className="section-kicker">{t(experiences.length > 0 ? "05 / MARI TERHUBUNG" : "04 / MARI TERHUBUNG")}</p>
          <h2>{t("Punya ide menarik?")}<br /><em>{t("Mari wujudkan bersama.")}</em></h2>
          <p>{t("Terbuka untuk percakapan tentang pengembangan produk, teknologi, dan peluang kolaborasi.")}</p>
          <div className="contact-actions">
            {profile.email && <a className="button button-lime" href={`mailto:${profile.email}`}>{t("Kirim email")} <Mail size={16} /></a>}
            {profile.resumeUrl && <a className="contact-social" href={profile.resumeUrl} target="_blank" rel="noreferrer"><FileText size={15} /> {t("Lihat CV")}</a>}
            {profile.coverLetterUrl && <a className="contact-social" href={profile.coverLetterUrl} target="_blank" rel="noreferrer"><FileText size={15} /> {t("Lihat cover letter")}</a>}
            {linkedinUrl && <a className="contact-social" href={linkedinUrl} target="_blank" rel="noreferrer">{t("Terhubung di LinkedIn")} <ArrowUpRight size={15} /></a>}
            {!profile.email && !profile.resumeUrl && !profile.coverLetterUrl && !linkedinUrl && <span className="contact-note">{t("Informasi kontak akan ditambahkan melalui panel admin.")}</span>}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="section-wrap footer-inner">
          <Link href="#beranda" className="brand-mark">mf<span>.</span></Link>
          <span>© {new Date().getFullYear()} {profile.name}. {t("Dibuat dengan penuh perhatian.")}</span>
          <a href="#beranda" className="footer-top">{t("KEMBALI KE ATAS ↑")}</a>
          <Link href="/admin/login" className="footer-admin">ADMIN</Link>
        </div>
      </footer>
    </main>
  );
}
