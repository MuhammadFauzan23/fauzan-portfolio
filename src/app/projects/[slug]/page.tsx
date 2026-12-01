import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, ArrowUpRight, ExternalLink, Github, Layers3 } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageProvider";
import { ProjectCoverImage } from "@/components/ProjectCoverImage";
import { ProjectGalleryCarousel } from "@/components/ProjectGalleryCarousel";
import { getProjectImageSources } from "@/lib/project-images";
import { db } from "@/lib/db";
import { translate, type Locale } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/seo";
import { projectDescriptionText, sanitizeProjectDescription } from "@/lib/project-description";

export const dynamic = "force-dynamic";

type ProjectPageProps = { params: Promise<{ slug: string }> };

function safeExternalUrl(value: string | null | undefined) {
  if (!value?.trim()) return null;

  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

async function getProject(slug: string) {
  return db.project.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  const siteUrl = getSiteUrl();
  const cover = project.coverUrl || project.images[0]?.url;

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${encodeURIComponent(project.slug)}` },
    openGraph: {
      title: project.title,
      description: project.summary,
      type: "article",
      url: `${siteUrl}/projects/${encodeURIComponent(project.slug)}`,
      ...(cover ? { images: [{ url: cover, alt: project.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
      ...(cover ? { images: [cover] } : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const [{ slug }, cookieStore] = await Promise.all([params, cookies()]);
  const project = await getProject(slug);
  if (!project) notFound();

  const locale: Locale = cookieStore.get("portfolio_locale")?.value === "en" ? "en" : "id";
  const t = (text: string) => translate(locale, text);
  const liveUrl = safeExternalUrl(project.liveUrl);
  const repoUrl = safeExternalUrl(project.repoUrl);
  const coverSources = getProjectImageSources(project.coverUrl, project.images);
  const cover = coverSources[0] ?? null;
  const gallery = project.images.filter((image) => image.url !== cover);
  const galleryFigures = gallery.map((image, index) => (
    <figure className="project-detail-gallery-slide" key={image.id ?? image.url}>
      <img src={image.url} alt={image.caption || `${t("Dokumentasi")} ${project.title} ${index + 1}`} />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  ));
  const descriptionSource = project.description.trim() || project.summary;
  const descriptionHtml = sanitizeProjectDescription(descriptionSource);
  const description = projectDescriptionText(descriptionSource);
  const projectUrl = `${getSiteUrl()}/projects/${encodeURIComponent(project.slug)}`;
  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description,
    url: projectUrl,
    ...(cover ? { image: cover } : {}),
    ...(project.role ? { creator: { "@type": "Person", name: "Muhammad Fauzan", jobTitle: project.role } } : {}),
    keywords: project.technologies.join(", "),
  };

  return (
    <main className="project-detail-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectSchema).replace(/</g, "\\u003c") }} />
      <header className="project-detail-header">
        <div className="section-wrap project-detail-header-inner">
          <Link className="project-back-link" href="/#proyek"><ArrowLeft size={15} /> {t("Kembali ke proyek")}</Link>
          <LanguageSwitcher />
        </div>
      </header>

      <article className="project-detail section-wrap">
        <div className="project-detail-intro">
          <p className="section-kicker">{t(project.featured ? "PROYEK UNGGULAN" : "PROYEK")} <span>/</span> {project.role || t("Studi kasus")}</p>
          <h1>{project.title}</h1>
          <p className="project-detail-summary">{project.summary}</p>
          <div className="project-detail-actions">
            {liveUrl && <a className="button button-dark" href={liveUrl} target="_blank" rel="noreferrer">{t("Lihat demo")} <ArrowUpRight size={15} /></a>}
            {repoUrl && <a className="button button-light" href={repoUrl} target="_blank" rel="noreferrer"><Github size={15} /> {t("Lihat repositori")}</a>}
          </div>
        </div>

        {coverSources.length > 0 ? (
          <figure className="project-detail-cover">
            <ProjectCoverImage
              sources={coverSources}
              alt={`${t("Pratinjau")} ${project.title}`}
              className="project-detail-cover-image"
              fallbackLabel={t("Pratinjau gambar tidak tersedia")}
            />
          </figure>
        ) : (
          <div className="project-detail-cover project-detail-cover-empty"><Layers3 size={36} /><span>{project.title}</span></div>
        )}

        <div className="project-detail-layout">
          <section className="project-detail-story">
            <p className="section-kicker">{t("TENTANG PROYEK")}</p>
            <h2>{t("Gambaran proyek")}</h2>
            <div className="project-detail-description" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
          </section>
          <aside className="project-detail-sidebar">
            {project.role && <div className="project-detail-fact"><span>{t("Peran")}</span><strong>{project.role}</strong></div>}
            <div className="project-detail-fact"><span>{t("Teknologi")}</span>
              {project.technologies.length ? <div className="project-detail-tags">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div> : <strong>—</strong>}
            </div>
            {(liveUrl || repoUrl) && <div className="project-detail-fact"><span>{t("Tautan proyek")}</span><div className="project-detail-links">
              {liveUrl && <a href={liveUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> {t("Demo langsung")}</a>}
              {repoUrl && <a href={repoUrl} target="_blank" rel="noreferrer"><Github size={14} /> {t("Repositori")}</a>}
            </div></div>}
          </aside>
        </div>

        {gallery.length > 0 && <section className="project-detail-gallery">
          <div className="section-heading"><div><p className="section-kicker">{t("DOKUMENTASI")}</p><h2>{t("Cuplikan proyek")}<span>.</span></h2></div><p className="section-aside">{gallery.length + (cover ? 1 : 0)} {t("gambar dokumentasi")}</p></div>
          {gallery.length > 4 ? (
            <ProjectGalleryCarousel
              total={gallery.length}
              label={t("Galeri gambar proyek")}
              previousLabel={t("Gambar sebelumnya")}
              nextLabel={t("Gambar berikutnya")}
            >
              {galleryFigures}
            </ProjectGalleryCarousel>
          ) : (
            <div className="project-detail-gallery-grid">{galleryFigures}</div>
          )}
        </section>}

        <footer className="project-detail-footer"><Link className="project-back-link" href="/#proyek"><ArrowLeft size={15} /> {t("Kembali ke proyek")}</Link><span>MF / {project.slug.toUpperCase()}</span></footer>
      </article>
    </main>
  );
}
