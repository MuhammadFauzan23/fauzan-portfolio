"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { softSkillOptions, techGroups, techOptions } from "@/lib/tech";
import { TechIcon } from "@/components/TechIcon";
import { ProjectCoverImage } from "@/components/ProjectCoverImage";
import { getProjectImageSources } from "@/lib/project-images";
import { safeExternalUrl } from "@/lib/project-links";
import { ArrowUpRight, ExternalLink, Github, Languages, LoaderCircle, LogOut, Plus, Save, Trash2, Upload } from "lucide-react";
import Select from "react-select";
import CreatableSelect from "react-select/creatable";
import locationGroups from "@/data/locations.json";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import { translate } from "@/lib/i18n";

const ProjectDescriptionEditor = dynamic(() => import("@/components/ProjectDescriptionEditor"), {
  ssr: false,
  loading: () => <div className="project-description-editor-loading">Loading editor...</div>,
});

type LocationOption = { label: string; value: string };
const locationOptions: LocationOption[] = locationGroups.flatMap((group) => group.options);
type TechnologyOption = { label: string; value: string };
type CompanyOption = { label: string; value: string; domain?: string };
const companyOptions: CompanyOption[] = [
  { label: "PT Astra International", value: "PT Astra International", domain: "astra.co.id" },
  { label: "PT Bank Central Asia Tbk", value: "PT Bank Central Asia Tbk", domain: "bca.co.id" },
  { label: "PT Telkom Indonesia", value: "PT Telkom Indonesia", domain: "telkom.co.id" },
  { label: "PT Bank Mandiri", value: "PT Bank Mandiri", domain: "bankmandiri.co.id" },
  { label: "PT Pertamina", value: "PT Pertamina", domain: "pertamina.com" },
  { label: "PT Bank Negara Indonesia", value: "PT Bank Negara Indonesia", domain: "bni.co.id" },
  { label: "PT Bank Rakyat Indonesia", value: "PT Bank Rakyat Indonesia", domain: "bri.co.id" },
  { label: "PT PLN Indonesia Power", value: "PT PLN", domain: "pln.co.id" },
  { label: "PT Garuda Indonesia", value: "Garuda Indonesia", domain: "garuda-indonesia.com" },
  { label: "PT Jasa Marga", value: "Jasa Marga", domain: "jasamarga.com" },
  { label: "PT Unilever Indonesia", value: "Unilever Indonesia", domain: "unilever.co.id" },
  { label: "PT Indofood CBP Sukses Makmur", value: "Indofood", domain: "indofood.com" },
  { label: "PT Djarum", value: "Djarum", domain: "djarum.com" },
  { label: "PT GoTo Gojek Tokopedia", value: "GoTo Group", domain: "goto.company" },
  { label: "PT XL Axiata", value: "XL Axiata", domain: "xl.co.id" },
  { label: "PT Indosat Ooredoo Hutchison", value: "Indosat", domain: "ioh.co.id" },
  { label: "PT Telekomunikasi Selular", value: "Telkomsel", domain: "telkomsel.com" },
  { label: "PT Indah Kiat Pulp & Paper", value: "APP Sinar Mas", domain: "app.co.id" },
  { label: "PT Semen Indonesia", value: "Semen Indonesia", domain: "sig.id" },
  { label: "PT Freeport Indonesia", value: "Freeport Indonesia", domain: "ptfi.co.id" },
  { label: "PT Adaro Indonesia", value: "Adaro", domain: "adaro.com" },
  { label: "PT Kalbe Farma", value: "Kalbe Farma", domain: "kalbe.co.id" },
  { label: "PT Sumber Alfaria Trijaya", value: "Alfamart", domain: "alfamart.co.id" },
  { label: "PT Lippo Karawaci", value: "Lippo", domain: "lippo.co.id" },
  { label: "PT Ciputra Group", value: "Ciputra Group", domain: "ciputra.com" },
  { label: "PT Gojek Indonesia", value: "Gojek", domain: "gojek.com" },
  { label: "Tokopedia", value: "Tokopedia", domain: "tokopedia.com" },
  { label: "Shopee", value: "Shopee", domain: "shopee.co.id" },
  { label: "Traveloka", value: "Traveloka", domain: "traveloka.com" },
  { label: "Bukalapak", value: "Bukalapak", domain: "bukalapak.com" },
  { label: "Blibli", value: "Blibli", domain: "blibli.com" },
  { label: "Ruangguru", value: "Ruangguru", domain: "ruangguru.com" },
  { label: "Halodoc", value: "Halodoc", domain: "halodoc.com" },
  { label: "Mekari", value: "Mekari", domain: "mekari.com" },
  { label: "J&T Express", value: "J&T Express", domain: "jet.co.id" },
  { label: "JD.ID", value: "JD.ID", domain: "jd.id" },
  { label: "OCBC Indonesia", value: "OCBC Indonesia", domain: "ocbc.id" },
  { label: "Bank CIMB Niaga", value: "CIMB Niaga", domain: "cimbniaga.co.id" },
  { label: "DBS Indonesia", value: "DBS Indonesia", domain: "dbs.com" },
  { label: "PT MNC Group", value: "MNC Group", domain: "mncgroup.com" },
  { label: "PT Emtek", value: "Emtek", domain: "emtek.co.id" },
  { label: "PT Kompas Gramedia", value: "Kompas Gramedia", domain: "kompasgramedia.com" },
  { label: "PT Media Nusantara Citra", value: "MNC Media", domain: "mncvision.id" },
  { label: "Detikcom", value: "Detikcom", domain: "detik.com" },
  { label: "Tempo", value: "Tempo", domain: "tempo.co" },
  { label: "KOMPAS", value: "Kompas", domain: "kompas.com" },
  { label: "PT Hanjaya Mandala Sampoerna", value: "Sampoerna", domain: "sampoerna.com" },
  { label: "PT Indo Tambangraya Megah", value: "ITM", domain: "itmg.co.id" },
  { label: "PT Adhi Karya", value: "Adhi Karya", domain: "adhi.co.id" },
  { label: "PT Waskita Karya", value: "Waskita Karya", domain: "waskita.co.id" },
  { label: "PT Wijaya Karya", value: "WIKA", domain: "wika.co.id" },
  { label: "PT PP (Persero)", value: "PP", domain: "ptpp.co.id" },
  { label: "PT Krakatau Steel", value: "Krakatau Steel", domain: "krakatausteel.com" },
  { label: "PT Aneka Tambang", value: "Antam", domain: "antam.com" },
  { label: "PT Bio Farma", value: "Bio Farma", domain: "biofarma.co.id" },
  { label: "PT Kimia Farma", value: "Kimia Farma", domain: "kimiafarma.co.id" },
  { label: "PT POS Indonesia", value: "Pos Indonesia", domain: "posindonesia.co.id" },
  { label: "PT Kereta Api Indonesia", value: "KAI", domain: "kai.id" },
  { label: "PT Lion Group", value: "Lion Air", domain: "lionair.co.id" },
  { label: "PT Angkasa Pura", value: "Angkasa Pura", domain: "ap1.co.id" },
  { label: "PT Pelabuhan Indonesia", value: "Pelindo", domain: "pelindo.co.id" },
  { label: "GoPay", value: "GoPay", domain: "gopay.co.id" },
  { label: "OVO", value: "OVO", domain: "ovo.id" },
  { label: "Dana", value: "DANA", domain: "dana.id" },
  { label: "LinkAja", value: "LinkAja", domain: "linkaja.id" },
  { label: "Xendit", value: "Xendit", domain: "xendit.co" },
  { label: "Midtrans", value: "Midtrans", domain: "midtrans.com" },
  { label: "Jenius", value: "Jenius", domain: "jenius.com" },
  { label: "Flip", value: "Flip", domain: "flip.id" },
  { label: "Akulaku", value: "Akulaku", domain: "akulaku.com" },
  { label: "Kredivo", value: "Kredivo", domain: "kredivo.com" },
  { label: "Privy", value: "Privy", domain: "privy.id" },
  { label: "Bibit", value: "Bibit", domain: "bibit.id" },
  { label: "Ajaib", value: "Ajaib", domain: "ajaib.co.id" },
  { label: "Investree", value: "Investree", domain: "investree.id" },
  { label: "DOKU", value: "DOKU", domain: "doku.com" },
  { label: "ICTWATCH", value: "ICTWATCH", domain: "ictwatch.internasional" },
  { label: "Individu / Freelance", value: "Freelance", domain: "" },
  { label: "Microsoft", value: "Microsoft", domain: "microsoft.com" },
  { label: "Google", value: "Google", domain: "google.com" },
  { label: "Amazon", value: "Amazon", domain: "amazon.com" },
  { label: "Apple", value: "Apple", domain: "apple.com" },
  { label: "Meta", value: "Meta", domain: "meta.com" },
  { label: "Netflix", value: "Netflix", domain: "netflix.com" },
  { label: "Adobe", value: "Adobe", domain: "adobe.com" },
  { label: "LinkedIn", value: "LinkedIn", domain: "linkedin.com" },
];
const technologySelectGroups = techGroups.map(({ category, options }) => ({
  label: category,
  options: options.map(({ name }) => ({ label: name, value: name })),
}));
const skillSelectGroups = [
  ...technologySelectGroups,
  { label: "Soft Skills", options: softSkillOptions.map(({ name }) => ({ label: name, value: name })) },
];

function getSkillDefinition(name: string) {
  const knownSkill = [...techOptions, ...softSkillOptions].find((option) => option.name === name);
  if (knownSkill) return { name: knownSkill.name, category: knownSkill.category, iconSlug: knownSkill.slug };

  const customName = name.trim();
  return {
    name: customName,
    category: "Other",
    iconSlug: customName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "custom",
  };
}

type Profile = {
  name: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  summary: string;
  summaryEn: string;
  about: string;
  aboutEn: string;
  aboutTitle: string;
  aboutTitleEn: string;
  aboutHighlight: string;
  aboutHighlightEn: string;
  avatarUrl: string;
  avatarShape: "arch" | "circle" | "rounded" | "square";
  avatarSize: number;
  avatarPositionX: number;
  avatarPositionY: number;
  avatarZoom: number;
  resumeUrl: string;
  coverLetterUrl: string;
  githubUrl: string;
  linkedinUrl: string;
};

type Skill = {
  id: string;
  name: string;
  category: string;
  iconSlug: string;
  proficiency: number;
  sortOrder: number;
};

type ProjectImage = {
  id?: string;
  url: string;
  publicId?: string;
  caption?: string;
};

type Project = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  role: string;
  technologies: string[];
  coverUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  images: ProjectImage[];
};

type Experience = {
  id: string;
  title: string;
  company: string;
  employmentType: string;
  location: string;
  locationType: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  skills: string[];
  companyUrl: string;
  companyLogoUrl: string;
  sortOrder: number;
};

type Notice = { text: string; error: boolean } | null;

const initialProfile: Profile = {
  name: "Muhammad Fauzan",
  headline: "Full Stack Developer / Software Engineer",
  location: "Indonesia",
  email: "",
  phone: "",
  summary: "",
  summaryEn: "",
  about: "",
  aboutEn: "",
  aboutTitle: "Teknologi yang baik",
  aboutTitleEn: "Good technology",
  aboutHighlight: "memudahkan hal rumit.",
  aboutHighlightEn: "makes complex things simple.",
  avatarUrl: "",
  avatarShape: "arch",
  avatarSize: 78,
  avatarPositionX: 50,
  avatarPositionY: 36,
  avatarZoom: 100,
  resumeUrl: "",
  coverLetterUrl: "",
  githubUrl: "",
  linkedinUrl: "",
};

const initialSkill = { name: "", category: "Language", iconSlug: "javascript", proficiency: 80 };
const emptyProject = (): Project => ({
  id: "",
  title: "",
  slug: "",
  summary: "",
  description: "",
  role: "",
  technologies: [],
  coverUrl: "",
  liveUrl: "",
  repoUrl: "",
  featured: false,
  images: [],
});
const emptyExperience = (): Experience => ({
  id: "",
  title: "",
  company: "",
  employmentType: "Full-time",
  location: "",
  locationType: "On-site",
  startDate: "",
  endDate: "",
  current: true,
  description: "",
  skills: [],
  companyUrl: "",
  companyLogoUrl: "",
  sortOrder: 0,
});

function experienceMonth(value: string | Date | null | undefined) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function normalizeExperience(experience: Experience): Experience {
  return {
    ...emptyExperience(),
    ...experience,
    employmentType: experience.employmentType ?? "",
    location: experience.location ?? "",
    locationType: experience.locationType ?? "",
    startDate: experienceMonth(experience.startDate),
    endDate: experienceMonth(experience.endDate),
    description: experience.description ?? "",
    skills: experience.skills ?? [],
    companyUrl: experience.companyUrl ?? "",
    companyLogoUrl: experience.companyLogoUrl ?? "",
  };
}

function normalizeProfile(profile: Partial<Profile> | null): Profile {
  const merged = { ...initialProfile, ...profile };
  return {
    ...merged,
    name: merged.name ?? initialProfile.name,
    headline: merged.headline ?? initialProfile.headline,
    location: merged.location ?? initialProfile.location,
    email: merged.email ?? "",
    phone: merged.phone ?? "",
    summary: merged.summary ?? "",
    summaryEn: merged.summaryEn ?? "",
    about: merged.about ?? "",
    aboutEn: merged.aboutEn ?? "",
    aboutTitle: merged.aboutTitle ?? initialProfile.aboutTitle,
    aboutTitleEn: merged.aboutTitleEn ?? initialProfile.aboutTitleEn,
    aboutHighlight: merged.aboutHighlight ?? initialProfile.aboutHighlight,
    aboutHighlightEn: merged.aboutHighlightEn ?? initialProfile.aboutHighlightEn,
    avatarUrl: merged.avatarUrl ?? "",
    avatarShape: ["arch", "circle", "rounded", "square"].includes(merged.avatarShape) ? merged.avatarShape : "arch",
    avatarSize: Math.min(100, Math.max(50, Number(merged.avatarSize) || 78)),
    avatarPositionX: Math.min(100, Math.max(0, Number(merged.avatarPositionX) || 50)),
    avatarPositionY: Math.min(100, Math.max(0, Number(merged.avatarPositionY) || 36)),
    avatarZoom: Math.min(180, Math.max(100, Number(merged.avatarZoom) || 100)),
    resumeUrl: merged.resumeUrl ?? "",
    coverLetterUrl: merged.coverLetterUrl ?? "",
    githubUrl: merged.githubUrl ?? "",
    linkedinUrl: merged.linkedinUrl ?? "",
  };
}

function normalizeProject(project: Project): Project {
  return {
    ...project,
    role: project.role ?? "",
    coverUrl: project.coverUrl ?? "",
    liveUrl: project.liveUrl ?? "",
    repoUrl: project.repoUrl ?? "",
    technologies: project.technologies ?? [],
    images: project.images ?? [],
  };
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data && typeof data.error === "string" ? data.error : "Permintaan tidak berhasil.";
    throw new Error(message);
  }

  return data as T;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Silakan coba lagi.";
}

export default function AdminPanel() {
  const { locale } = useLanguage();
  const t = (text: string) => translate(locale, text);
  const [tab, setTab] = useState<"profile" | "experience" | "skills" | "projects">("profile");
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skill, setSkill] = useState(initialSkill);
  const [selectedSkillOptions, setSelectedSkillOptions] = useState<TechnologyOption[]>([]);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [project, setProject] = useState<Project>(emptyProject);
  const projectDescriptionRef = useRef("");
  const [editingProject, setEditingProject] = useState(false);
  const [projectEditorVersion, setProjectEditorVersion] = useState(0);
  const [experience, setExperience] = useState<Experience>(emptyExperience);
  const [editingExperience, setEditingExperience] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [translatingProfile, setTranslatingProfile] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const experienceSkillGroups = [
    ...skillSelectGroups,
    {
      label: locale === "en" ? "Saved skills" : "Keahlian tersimpan",
      options: skills
        .filter((item) => !skillSelectGroups.some((group) =>
          group.options.some((option) => option.value.toLowerCase() === item.name.toLowerCase()),
        ))
        .map((item) => ({ label: item.name, value: item.name })),
    },
  ].filter((group) => group.options.length > 0);

  async function load() {
    const [savedProfile, savedSkills, savedProjects, savedExperiences] = await Promise.all([
      requestJson<Profile | null>("/api/profile"),
      requestJson<Skill[]>("/api/skills"),
      requestJson<Project[]>("/api/projects"),
      requestJson<Experience[]>("/api/experiences"),
    ]);

    setProfile(normalizeProfile(savedProfile));
    setSkills(savedSkills);
    setProjects(savedProjects.map(normalizeProject));
    setExperiences(savedExperiences.map(normalizeExperience));
  }

  useEffect(() => {
    load()
      .catch((error: unknown) => setNotice({ text: errorMessage(error), error: true }))
      .finally(() => setLoading(false));
  }, []);

  function showNotice(text: string, error = false) {
    setNotice({ text, error });
    window.setTimeout(() => setNotice(null), 4000);
  }

  async function confirmDelete(message: string) {
    const result = await Swal.fire({
      title: t("Konfirmasi penghapusan"),
      text: t(message),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("Hapus"),
      cancelButtonText: t("Batal"),
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        popup: "portfolio-swal-popup",
        confirmButton: "portfolio-swal-confirm",
        cancelButton: "portfolio-swal-cancel",
      },
    });

    return result.isConfirmed;
  }

  function profileInput(key: keyof Profile, label: string, type = "text") {
    return (
      <label className="admin-field">
        <span className="label">{label}</span>
        <input
          className="field"
          type={type}
          value={profile[key]}
          onChange={(event) => setProfile({ ...profile, [key]: event.target.value })}
        />
      </label>
    );
  }

  function locationInput() {
    const selectedLocation = locationOptions.find((option) => option.value === profile.location)
      ?? (profile.location ? { label: profile.location, value: profile.location } : null);

    return (
      <div className="admin-field admin-wide">
        <label className="label" htmlFor="profile-location">{t("Lokasi")}</label>
        <CreatableSelect<LocationOption, false>
          inputId="profile-location"
          aria-label={t("Lokasi")}
          classNamePrefix="location-select"
          options={locationGroups as { label: string; options: LocationOption[] }[]}
          value={selectedLocation}
          onChange={(option) => setProfile({ ...profile, location: option?.value ?? "" })}
          onCreateOption={(value) => setProfile({ ...profile, location: value.trim() })}
          formatCreateLabel={(value) => `${t("Gunakan lokasi")} “${value}”`}
          placeholder={t("Cari atau ketik lokasi...")}
          noOptionsMessage={() => t("Lokasi tidak ditemukan")}
          isClearable
        />
        <span className="admin-help">{t("Cari lokasi dari daftar atau ketik lokasi lain.")}</span>
      </div>
    );
  }

  function documentInput(key: "resumeUrl" | "coverLetterUrl", label: string) {
    return (
      <div className="admin-field">
        <span className="label">{label} (PDF)</span>
        <input className="field" type="text" aria-label={`${t("Tautan")} ${label}`} value={profile[key]} onChange={(event) => setProfile({ ...profile, [key]: event.target.value })} placeholder={t("Tautan file PDF")} />
        <div className="admin-document-actions">
          {profile[key] && <a className="admin-file-button" href={profile[key]} target="_blank" rel="noreferrer">{t("Lihat file")}</a>}
          <label className="admin-file-button">
            <Upload size={14} /> {busy ? t("Mengunggah...") : `${t("Unggah")} ${label}`}
            <input type="file" accept=".pdf,application/pdf" disabled={busy} onChange={(event) => uploadDocument(event.target.files?.[0] || null, key)} />
          </label>
        </div>
        <span className="admin-help">{t("PDF maksimal 10 MB. Klik Simpan profil setelah unggahan selesai.")}</span>
      </div>
    );
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await requestJson("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      showNotice(t("Profil berhasil diperbarui."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setBusy(false);
    }
  }

  async function translateProfileToEnglish() {
    const fields = [
      { source: "summary", target: "summaryEn" },
      { source: "about", target: "aboutEn" },
      { source: "aboutTitle", target: "aboutTitleEn" },
      { source: "aboutHighlight", target: "aboutHighlightEn" },
    ] as const;
    const entries = fields
      .map(({ source, target }) => ({ target, text: profile[source].trim() }))
      .filter(({ text }) => text.length > 0);

    if (!entries.length) {
      showNotice(t("Isi teks Bahasa Indonesia yang ingin diterjemahkan terlebih dahulu."), true);
      return;
    }

    setTranslatingProfile(true);
    try {
      const result = await requestJson<{ translations: string[] }>("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: entries.map(({ text }) => text), source: "id", target: "en" }),
        signal: AbortSignal.timeout(20000),
      });

      const translatedFields: Partial<Pick<Profile, "summaryEn" | "aboutEn" | "aboutTitleEn" | "aboutHighlightEn">> = {};
      entries.forEach(({ target }, index) => {
        translatedFields[target] = result.translations[index];
      });
      setProfile((current) => ({ ...current, ...translatedFields }));
      showNotice(t("Terjemahan selesai. Periksa hasilnya, lalu klik Simpan profil."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setTranslatingProfile(false);
    }
  }

  function chooseTech(name: string) {
    if (!name.trim()) {
      setSkill({ ...skill, name: "", category: initialSkill.category, iconSlug: initialSkill.iconSlug });
      return;
    }
    setSkill({ ...skill, ...getSkillDefinition(name) });
  }

  function updateSelectedSkillOptions(options: TechnologyOption[]) {
    setSelectedSkillOptions(options);
    const firstOption = options[0];
    if (firstOption) {
      setSkill({ ...skill, ...getSkillDefinition(firstOption.value) });
    } else {
      setSkill({ ...skill, name: "", category: initialSkill.category, iconSlug: initialSkill.iconSlug });
    }
  }

  function createSkillOption(value: string) {
    const name = value.trim();
    if (!name
      || skills.some((item) => item.name.toLowerCase() === name.toLowerCase())
      || selectedSkillOptions.some((option) => option.value.toLowerCase() === name.toLowerCase())) return;
    updateSelectedSkillOptions([...selectedSkillOptions, { label: name, value: name }]);
  }

  function createSingleSkillOption(value: string) {
    const name = value.trim();
    if (!name || skills.some((item) => item.name.toLowerCase() === name.toLowerCase() && item.id !== editingSkillId)) return;
    setSelectedSkillOptions([{ label: name, value: name }]);
    chooseTech(name);
  }

  async function saveSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const skillId = editingSkillId;
    const isBatchCreate = !skillId && selectedSkillOptions.length > 1;
    setSavingSkill(true);
    try {
      const requestBody = isBatchCreate
        ? {
            skills: selectedSkillOptions.map(({ value }) => ({
              ...getSkillDefinition(value),
              proficiency: skill.proficiency,
            })),
          }
        : { ...skill, ...(skillId ? { id: skillId } : {}) };
      const savedResult = await requestJson<Skill | Skill[]>("/api/skills", {
        method: skillId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(5000),
      });
      const savedSkills = Array.isArray(savedResult) ? savedResult : [savedResult];
      setSkills((current) => {
        const updated = skillId
          ? current.map((item) => item.id === skillId ? savedSkills[0] : item)
          : [...current, ...savedSkills];
        return updated.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
      });
      setSkill(initialSkill);
      setSelectedSkillOptions([]);
      setEditingSkillId(null);
      showNotice(isBatchCreate
        ? (locale === "en" ? `${savedSkills.length} skills added successfully.` : `${savedSkills.length} keahlian berhasil ditambahkan.`)
        : t(skillId ? "Keahlian berhasil diperbarui." : "Keahlian berhasil ditambahkan."));
    } catch (error) {
      if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
        try {
          const currentSkills = await requestJson<Skill[]>("/api/skills", { signal: AbortSignal.timeout(2000) });
          setSkills(currentSkills);
          const expectedSkills = isBatchCreate
            ? selectedSkillOptions.map(({ value }) => ({ ...getSkillDefinition(value), proficiency: skill.proficiency }))
            : [skill];
          const saveWasPersisted = expectedSkills.every((expected) => currentSkills.some((item) =>
            (skillId ? item.id === skillId : item.name === expected.name)
            && item.category === expected.category
            && item.iconSlug === expected.iconSlug
            && item.proficiency === expected.proficiency,
          ));

          if (saveWasPersisted) {
            setSkill(initialSkill);
            setSelectedSkillOptions([]);
            setEditingSkillId(null);
            showNotice(isBatchCreate
              ? (locale === "en" ? `${expectedSkills.length} skills added successfully.` : `${expectedSkills.length} keahlian berhasil ditambahkan.`)
              : t(skillId ? "Keahlian berhasil diperbarui." : "Keahlian berhasil ditambahkan."));
          } else {
            showNotice(locale === "en" ? "Saving took too long. The skills list was refreshed; please check the result." : "Proses simpan terlalu lama. Daftar keahlian sudah dimuat ulang; silakan periksa hasilnya.", true);
          }
        } catch {
          showNotice(locale === "en" ? "Saving timed out. Reload the page to check whether the skill was saved." : "Waktu simpan habis. Muat ulang halaman untuk memastikan keahlian tersimpan.", true);
        }
      } else {
        showNotice(t(errorMessage(error)), true);
      }
    } finally {
      setSavingSkill(false);
    }
  }

  async function deleteSkill(id: string) {
    try {
      await requestJson("/api/skills", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setSkills((current) => current.filter((item) => item.id !== id));
      if (editingSkillId === id) {
        setSkill(initialSkill);
        setSelectedSkillOptions([]);
        setEditingSkillId(null);
      }
      showNotice(t("Keahlian berhasil dihapus."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    }
  }

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("files", file));
      const result = await requestJson<{ files: ProjectImage[] }>("/api/upload", { method: "POST", body: formData });
      setProject((current) => ({
        ...current,
        images: [...current.images, ...result.files],
        coverUrl: current.coverUrl || result.files[0]?.url || "",
      }));
      showNotice(locale === "en" ? `${result.files.length} images uploaded successfully.` : `${result.files.length} gambar berhasil diunggah.`);
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setBusy(false);
    }
  }

  async function uploadAvatar(file: File | null) {
    if (!file) return;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("files", file);
      const result = await requestJson<{ files: ProjectImage[] }>("/api/upload", { method: "POST", body: formData });
      if (!result.files[0]?.url) throw new Error(t("Server tidak mengembalikan gambar yang berhasil diunggah."));
      setProfile((current) => ({ ...current, avatarUrl: result.files[0].url }));
      showNotice(t("Foto berhasil diunggah. Simpan profil untuk menerbitkannya."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setBusy(false);
    }
  }

  async function uploadCompanyLogo(file: File | null) {
    if (!file) return;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("files", file);
      const result = await requestJson<{ files: ProjectImage[] }>("/api/upload", { method: "POST", body: formData });
      if (!result.files[0]?.url) throw new Error(t("Server tidak mengembalikan gambar yang berhasil diunggah."));
      setExperience((current) => ({ ...current, companyLogoUrl: result.files[0].url }));
      showNotice(t("Logo perusahaan berhasil diunggah."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setBusy(false);
    }
  }

  async function uploadDocument(file: File | null, key: "resumeUrl" | "coverLetterUrl") {
    if (!file) return;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", key === "resumeUrl" ? "cv" : "cover-letter");
      const result = await requestJson<{ url: string }>("/api/upload/document", { method: "POST", body: formData });
      setProfile((current) => ({ ...current, [key]: result.url }));
      showNotice(t("PDF berhasil diunggah. Klik Simpan profil untuk menyimpan tautannya."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setBusy(false);
    }
  }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const updatingProject = editingProject;
      const projectToSave = { ...project, description: projectDescriptionRef.current };
      const savedProject = await requestJson<Project>("/api/projects", {
        method: updatingProject ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectToSave),
      });
      setProjects((await requestJson<Project[]>("/api/projects")).map(normalizeProject));
      if (updatingProject) {
        const normalizedProject = normalizeProject(savedProject);
        setProject(normalizedProject);
        projectDescriptionRef.current = normalizedProject.description;
      } else {
        setProject(emptyProject());
        projectDescriptionRef.current = "";
        setEditingProject(false);
      }
      setProjectEditorVersion((version) => version + 1);
      showNotice(t(updatingProject ? "Proyek berhasil diperbarui." : "Proyek berhasil ditambahkan."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setBusy(false);
    }
  }

  async function deleteProject(id: string) {
    if (!(await confirmDelete("Hapus proyek ini beserta daftar dokumentasinya?"))) return;
    try {
      await requestJson("/api/projects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setProjects((current) => current.filter((item) => item.id !== id));
      showNotice(t("Proyek berhasil dihapus."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    }
  }

  async function saveExperience(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const saved = await requestJson<Experience>("/api/experiences", {
        method: editingExperience ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(experience),
      });
      const normalized = normalizeExperience(saved);
      setExperiences((current) => {
        const updated = editingExperience
          ? current.map((item) => item.id === normalized.id ? normalized : item)
          : [normalized, ...current];
        return updated.sort((a, b) => Number(b.current) - Number(a.current) || b.startDate.localeCompare(a.startDate) || a.sortOrder - b.sortOrder);
      });
      setExperience(emptyExperience());
      setEditingExperience(false);
      showNotice(t(editingExperience ? "Pengalaman kerja berhasil diperbarui." : "Pengalaman kerja berhasil ditambahkan."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    } finally {
      setBusy(false);
    }
  }

  async function deleteExperience(id: string) {
    if (!(await confirmDelete("Hapus pengalaman kerja ini?"))) return;
    try {
      await requestJson("/api/experiences", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setExperiences((current) => current.filter((item) => item.id !== id));
      if (experience.id === id) {
        setExperience(emptyExperience());
        setEditingExperience(false);
      }
      showNotice(t("Pengalaman kerja berhasil dihapus."));
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    }
  }

  async function logout() {
    try {
      await requestJson("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (error) {
      showNotice(t(errorMessage(error)), true);
    }
  }

  return (
    <main className="admin-app admin-dashboard">
      <header className="admin-header">
        <div className="container admin-header-inner">
          <div>
            <p className="admin-kicker">{t("PENGELOLAAN PORTFOLIO")}</p>
            <h1>{t("Panel admin")}</h1>
          </div>
          <div className="admin-header-actions">
            <LanguageSwitcher />
            <a href="/" target="_blank" rel="noreferrer" className="btn btn-ghost">{t("Lihat website")} <ExternalLink size={14} /></a>
            <button type="button" onClick={logout} className="btn btn-ghost"><LogOut size={14} /> {t("Keluar")}</button>
          </div>
        </div>
      </header>

      <div className="container admin-content">
        <nav className="admin-tabs" aria-label={t("Menu pengelolaan")}>
          {([
            ["profile", "Profil"],
            ["experience", "Pengalaman kerja"],
            ["skills", "Keahlian"],
            ["projects", "Proyek"],
          ] as const).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}>{t(label)}</button>
          ))}
        </nav>

        {notice && <div className={`admin-notice${notice.error ? " is-error" : ""}`} role={notice.error ? "alert" : "status"}>{t(notice.text)}</div>}
        {loading ? <div className="panel admin-loading">{t("Memuat konten portfolio...")}</div> : (
          <>
            {tab === "profile" && (
              <form onSubmit={saveProfile} className="panel admin-form">
                <div className="admin-section-intro">
                    <p className="admin-kicker">{t("INFORMASI PERSONAL")}</p>
                    <h2>{t("Profil profesional")}</h2>
                    <p>{t("Konten ini akan ditampilkan di halaman utama portfolio.")}</p>
                </div>
                <div className="admin-form-grid">
                  {profileInput("name", t("Nama lengkap"))}
                  {profileInput("headline", t("Jabatan profesional"))}
                  {locationInput()}
                  {profileInput("email", t("Email"), "email")}
                  {profileInput("phone", t("Nomor telepon"))}
                  <div className="admin-wide admin-document-grid">
                    {documentInput("resumeUrl", "CV")}
                    {documentInput("coverLetterUrl", t("Cover letter"))}
                  </div>
                  {profileInput("githubUrl", t("Tautan GitHub"))}
                  {profileInput("linkedinUrl", t("Tautan LinkedIn"))}
                  <div className="admin-field admin-wide">
                    <span className="label">{t("Foto profil")}</span>
                    <span className="admin-help">{t("Foto ini menjadi pengenal utama di tampilan awal website. Unggah melalui Cloudinary atau masukkan URL gambar publik.")}</span>
                    <div className="admin-upload-row">
                      {profile.avatarUrl ? (
                        <img
                          src={profile.avatarUrl}
                          alt={t("Pratinjau foto profil")}
                          className={`admin-avatar-preview avatar-shape-${profile.avatarShape}`}
                          style={{
                            objectPosition: `${profile.avatarPositionX}% ${profile.avatarPositionY}%`,
                            transform: `scale(${profile.avatarZoom / 100})`,
                          }}
                        />
                      ) : (
                        <div className={`admin-avatar-preview admin-avatar-fallback avatar-shape-${profile.avatarShape}`}>MF</div>
                      )}
                      <div className="admin-upload-controls">
                        <input className="field" aria-label={t("URL foto profil")} value={profile.avatarUrl} onChange={(event) => setProfile({ ...profile, avatarUrl: event.target.value })} placeholder={t("Masukkan URL gambar")} />
                        <label className="admin-file-button">
                          <Upload size={14} /> {busy ? t("Mengunggah...") : t("Unggah foto")}
                          <input type="file" accept="image/*" disabled={busy} onChange={(event) => uploadAvatar(event.target.files?.[0] || null)} />
                        </label>
                      </div>
                    </div>
                    <div className="admin-avatar-settings">
                      <label className="admin-field">
                        <span className="label">{t("Bentuk foto")}</span>
                        <select
                          className="field"
                          value={profile.avatarShape}
                          onChange={(event) => setProfile({ ...profile, avatarShape: event.target.value as Profile["avatarShape"] })}
                        >
                          <option value="arch">{t("Lengkung atas")}</option>
                          <option value="circle">{t("Lingkaran")}</option>
                          <option value="rounded">{t("Sudut melengkung")}</option>
                          <option value="square">{t("Kotak")}</option>
                        </select>
                      </label>
                      <label className="admin-field">
                        <span className="label">{t("Ukuran foto")} <span className="admin-count">{profile.avatarSize}%</span></span>
                        <input className="field" type="range" min="50" max="100" value={profile.avatarSize} onChange={(event) => setProfile({ ...profile, avatarSize: Number(event.target.value) })} />
                      </label>
                      <label className="admin-field">
                        <span className="label">{t("Posisi horizontal")} <span className="admin-count">{profile.avatarPositionX}%</span></span>
                        <input className="field" type="range" min="0" max="100" value={profile.avatarPositionX} onChange={(event) => setProfile({ ...profile, avatarPositionX: Number(event.target.value) })} />
                      </label>
                      <label className="admin-field">
                        <span className="label">{t("Posisi vertikal")} <span className="admin-count">{profile.avatarPositionY}%</span></span>
                        <input className="field" type="range" min="0" max="100" value={profile.avatarPositionY} onChange={(event) => setProfile({ ...profile, avatarPositionY: Number(event.target.value) })} />
                      </label>
                      <label className="admin-field">
                        <span className="label">{t("Zoom foto")} <span className="admin-count">{profile.avatarZoom}%</span></span>
                        <input className="field" type="range" min="100" max="180" value={profile.avatarZoom} onChange={(event) => setProfile({ ...profile, avatarZoom: Number(event.target.value) })} />
                      </label>
                    </div>
                    <span className="admin-help">{t("Pengaturan ini mengubah tampilan foto tanpa memotong atau mengompresi file asli.")}</span>
                  </div>
                  <label className="admin-field admin-wide">
                    <span className="label">{t("Ringkasan singkat")} — {t("Bahasa Indonesia")}</span>
                    <textarea className="field" rows={3} value={profile.summary} onChange={(event) => setProfile({ ...profile, summary: event.target.value })} />
                  </label>
                  <label className="admin-field admin-wide">
                    <span className="label">{t("Ringkasan singkat")} — English</span>
                    <textarea className="field" rows={3} value={profile.summaryEn} onChange={(event) => setProfile({ ...profile, summaryEn: event.target.value })} />
                    <span className="admin-help">{t("Ringkasan tampil di bagian pembuka/hero. Isi versi Indonesia dan English; teks tidak diterjemahkan otomatis.")}</span>
                  </label>
                  <label className="admin-field admin-wide">
                    <span className="label">{t("Tentang saya")} — {t("Bahasa Indonesia")}</span>
                    <textarea className="field" rows={5} value={profile.about} onChange={(event) => setProfile({ ...profile, about: event.target.value })} />
                  </label>
                  <label className="admin-field admin-wide">
                    <span className="label">{t("Tentang saya")} — English</span>
                    <textarea className="field" rows={5} value={profile.aboutEn} onChange={(event) => setProfile({ ...profile, aboutEn: event.target.value })} />
                    <span className="admin-help">{t("Tentang saya tampil di bagian About pada halaman utama. Isi kedua bahasa; teks tidak diterjemahkan otomatis.")}</span>
                  </label>
                  <div className="admin-section-intro admin-wide admin-about-editor-heading">
                    <p className="admin-kicker">{t("BAGIAN TENTANG")}</p>
                    <p>{t("Isi kedua bahasa agar judul About mengikuti pilihan bahasa website.")}</p>
                  </div>
                  <div className="admin-wide">
                    <button type="button" className="btn btn-ghost" onClick={translateProfileToEnglish} disabled={translatingProfile || busy}>
                      {translatingProfile ? <LoaderCircle size={14} className="admin-spinner" /> : <Languages size={14} />}
                      {translatingProfile ? t("Menerjemahkan...") : t("Terjemahkan ID → English")}
                    </button>
                    <span className="admin-help">{t("Terjemahkan ringkasan, Tentang saya, dan judul dari Bahasa Indonesia ke English. Periksa hasilnya sebelum menyimpan.")}</span>
                  </div>
                  {profileInput("aboutTitle", `${t("Judul bagian Tentang")} — ${t("Bahasa Indonesia")}`)}
                  {profileInput("aboutTitleEn", `${t("Judul bagian Tentang")} — English`)}
                  {profileInput("aboutHighlight", `${t("Judul penekanan")} — ${t("Bahasa Indonesia")}`)}
                  {profileInput("aboutHighlightEn", `${t("Judul penekanan")} — English`)}
                </div>
                <div className="admin-form-actions"><button className="btn" disabled={busy}><Save size={14} /> {t("Simpan profil")}</button></div>
              </form>
            )}

            {tab === "experience" && (
              <div className="admin-columns">
                <form onSubmit={saveExperience} className="panel admin-form">
                  <div className="admin-section-intro admin-form-heading">
                    <div>
                      <p className="admin-kicker">{t(editingExperience ? "UBAH PENGALAMAN" : "RIWAYAT KARIER")}</p>
                      <h2>{t(editingExperience ? "Perbarui pengalaman kerja" : "Tambah pengalaman kerja")}</h2>
                      <p>{t("Tambahkan posisi, perusahaan, periode, dan tanggung jawab seperti pada profil LinkedIn.")}</p>
                    </div>
                    {editingExperience && <button type="button" className="btn btn-ghost" onClick={() => { setExperience(emptyExperience()); setEditingExperience(false); }}>{t("Batal")}</button>}
                  </div>
                  <div className="admin-form-grid">
                    <label className="admin-field">
                      <span className="label">{t("Jabatan")}</span>
                      <input className="field" required maxLength={160} value={experience.title} onChange={(event) => setExperience({ ...experience, title: event.target.value })} placeholder={t("Contoh: Full Stack Developer")} />
                    </label>
                    <div className="admin-field admin-wide">
                      <span className="label">{t("Nama perusahaan")}</span>
                      <CreatableSelect<CompanyOption, false>
                        inputId="experience-company"
                        aria-label={t("Nama perusahaan")}
                        classNamePrefix="company-select"
                        options={companyOptions}
                        value={experience.company ? (companyOptions.find((option) => option.value === experience.company) ?? { label: experience.company, value: experience.company }) : null}
                        onChange={(option) => {
                          const selected = option as CompanyOption | null;
                          setExperience((current) => ({
                            ...current,
                            company: selected?.value ?? "",
                            companyUrl: selected?.domain ? `https://${selected.domain}` : current.companyUrl,
                          }));
                        }}
                        onCreateOption={(value) => {
                          const name = value.trim();
                          if (name) setExperience((current) => ({ ...current, company: name }));
                        }}
                        placeholder={locale === "en" ? "Search or enter a company..." : "Cari atau ketik nama perusahaan..."}
                        formatCreateLabel={(value) => locale === "en" ? `Use "${value}"` : `Gunakan "${value}"`}
                        noOptionsMessage={() => locale === "en" ? "No companies found" : "Perusahaan tidak ditemukan"}
                        isClearable
                        required
                      />
                      <span className="admin-help">{t("Pilih perusahaan populer agar nama, domain, dan logo ditemukan otomatis.")}</span>
                    </div>
                    <label className="admin-field">
                      <span className="label">{t("Jenis pekerjaan")}</span>
                      <select className="field" value={experience.employmentType} onChange={(event) => setExperience({ ...experience, employmentType: event.target.value })}>
                        {["Full-time", "Part-time", "Self-employed", "Freelance", "Contract", "Internship", "Apprenticeship", "Seasonal", "Other"].map((option) => <option key={option} value={option}>{t(option)}</option>)}
                      </select>
                    </label>
                    <label className="admin-field">
                      <span className="label">{t("Lokasi kerja")}</span>
                      <input className="field" value={experience.location} onChange={(event) => setExperience({ ...experience, location: event.target.value })} placeholder={t("Contoh: Jakarta, Indonesia")} />
                    </label>
                    <label className="admin-field">
                      <span className="label">{t("Tipe lokasi")}</span>
                      <select className="field" value={experience.locationType} onChange={(event) => setExperience({ ...experience, locationType: event.target.value })}>
                        {["On-site", "Hybrid", "Remote"].map((option) => <option key={option} value={option}>{t(option)}</option>)}
                      </select>
                    </label>
                    <label className="admin-field">
                      <span className="label">{t("Tautan perusahaan")}</span>
                      <input className="field" type="url" value={experience.companyUrl} onChange={(event) => setExperience({ ...experience, companyUrl: event.target.value })} placeholder="https://" />
                    </label>
                    <div className="admin-field admin-wide">
                      <span className="label">{t("Logo perusahaan")}</span>
                      <div className="admin-company-logo-row">
                        {experience.companyLogoUrl ? (
                          <img src={experience.companyLogoUrl} alt={t("Logo perusahaan")} className="admin-company-logo-preview" />
                        ) : (
                          <div className="admin-company-logo-preview admin-company-logo-fallback">{experience.company.trim().slice(0, 2).toUpperCase() || "CO"}</div>
                        )}
                        <div className="admin-upload-controls">
                          <input className="field" type="text" aria-label={t("Logo perusahaan")} value={experience.companyLogoUrl} onChange={(event) => setExperience({ ...experience, companyLogoUrl: event.target.value })} placeholder={t("URL gambar logo atau unggah file")} />
                          <label className="admin-file-button">
                            <Upload size={14} /> {busy ? t("Mengunggah...") : t("Unggah logo")}
                            <input type="file" accept="image/*" disabled={busy} onChange={(event) => uploadCompanyLogo(event.target.files?.[0] || null)} />
                          </label>
                        </div>
                      </div>
                      <span className="admin-help">{t("Unggah logo atau isi URL gambar. Jika kosong, logo favicon diambil otomatis dari tautan perusahaan.")}</span>
                    </div>
                    <label className="admin-field">
                      <span className="label">{t("Tanggal mulai")}</span>
                      <input className="field" type="month" required value={experience.startDate} onChange={(event) => setExperience({ ...experience, startDate: event.target.value })} />
                    </label>
                    {!experience.current && <label className="admin-field">
                      <span className="label">{t("Tanggal selesai")}</span>
                      <input className="field" type="month" required min={experience.startDate || undefined} value={experience.endDate} onChange={(event) => setExperience({ ...experience, endDate: event.target.value })} />
                    </label>}
                    <label className="admin-featured admin-wide"><input type="checkbox" checked={experience.current} onChange={(event) => setExperience({ ...experience, current: event.target.checked, endDate: event.target.checked ? "" : experience.endDate })} /> {t("Saya masih bekerja di posisi ini")}</label>
                    <label className="admin-field admin-wide">
                      <span className="label">{t("Deskripsi dan tanggung jawab")}</span>
                      <textarea className="field" rows={5} maxLength={10000} value={experience.description} onChange={(event) => setExperience({ ...experience, description: event.target.value })} placeholder={t("Ceritakan kontribusi, pencapaian, dan tanggung jawab utama...")} />
                    </label>
                    <label className="admin-field admin-wide">
                      <span className="label">{t("Keahlian terkait")}</span>
                      <CreatableSelect<TechnologyOption, true>
                        inputId="experience-skills"
                        aria-label={t("Keahlian terkait")}
                        classNamePrefix="tech-select"
                        isMulti
                        closeMenuOnSelect={false}
                        options={experienceSkillGroups}
                        value={experience.skills.map((name) => ({ label: name, value: name }))}
                        onChange={(options) => setExperience({
                          ...experience,
                          skills: [...new Set([...options].map((option) => option.value.trim()).filter(Boolean))].slice(0, 30),
                        })}
                        onCreateOption={(value) => {
                          const name = value.trim();
                          if (!name || experience.skills.some((item) => item.toLowerCase() === name.toLowerCase())) return;
                          setExperience((current) => ({
                            ...current,
                            skills: [...new Set([...current.skills, name])].slice(0, 30),
                          }));
                        }}
                        isValidNewOption={(inputValue) => Boolean(inputValue.trim())
                          && inputValue.trim().length <= 80
                          && !experience.skills.some((item) => item.toLowerCase() === inputValue.trim().toLowerCase())}
                        placeholder={locale === "en" ? "Search and select multiple skills..." : "Cari dan pilih beberapa keahlian..."}
                        formatCreateLabel={(value) => locale === "en" ? `Add "${value}"` : `Tambah "${value}"`}
                        noOptionsMessage={() => locale === "en" ? "No skills found" : "Keahlian tidak ditemukan"}
                      />
                      <span className="admin-help">{t("Pilih satu atau banyak keahlian dari katalog, atau tambahkan keahlian khusus.")}</span>
                    </label>
                  </div>
                  <div className="admin-form-actions"><button className="btn" disabled={busy}><Save size={14} />{t(editingExperience ? "Simpan perubahan" : "Simpan pengalaman")}</button></div>
                </form>

                <section className="panel admin-form">
                  <div className="admin-section-intro">
                    <p className="admin-kicker">{t("RIWAYAT PROFESIONAL")}</p>
                    <h2>{t("Pengalaman kerja")} <span className="admin-count">{experiences.length}</span></h2>
                    <p>{t("Pengalaman ini akan tampil pada website portfolio.")}</p>
                  </div>
                  {experiences.length ? <div className="experience-list">{experiences.map((item) => {
                    const formatMonth = (value: string) => value
                      ? new Date(`${value}-01T00:00:00.000Z`).toLocaleDateString(locale === "en" ? "en-US" : "id-ID", { month: "short", year: "numeric", timeZone: "UTC" })
                      : "";
                    return (
                      <article className="experience-item" key={item.id}>
                        {item.companyLogoUrl ? (
                          <img src={item.companyLogoUrl} alt="" className="experience-item-marker" />
                        ) : (
                          <div className="experience-item-marker experience-item-marker-fallback" aria-hidden="true">{item.company.trim().slice(0, 2).toUpperCase()}</div>
                        )}
                        <div className="experience-item-copy">
                          <strong>{item.title}</strong>
                          <span>{item.company}{item.employmentType ? ` · ${t(item.employmentType)}` : ""}</span>
                          <span>{formatMonth(item.startDate)} — {item.current ? t("Sekarang") : formatMonth(item.endDate)} · {item.locationType ? t(item.locationType) : ""}</span>
                          {item.location && <span>{item.location}</span>}
                          {item.description && <p>{item.description}</p>}
                          {item.skills.length > 0 && <div className="experience-tags">{item.skills.map((name) => <span key={name}>{name}</span>)}</div>}
                          <div className="admin-item-actions">
                            <button type="button" onClick={() => { setExperience(normalizeExperience(item)); setEditingExperience(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t("Ubah")}</button>
                            <button type="button" className="is-danger" onClick={() => deleteExperience(item.id)}>{t("Hapus")}</button>
                          </div>
                        </div>
                      </article>
                    );
                  })}</div> : <p className="admin-empty">{t("Belum ada pengalaman kerja. Tambahkan posisi pertama melalui formulir ini.")}</p>}
                </section>
              </div>
            )}

            {tab === "skills" && (
              <div className="admin-columns">
                <form onSubmit={saveSkill} className="panel admin-form">
                  <div className="admin-section-intro">
                    <p className="admin-kicker">{t(editingSkillId ? "UBAH KEAHLIAN" : "KEAHLIAN")}</p>
                    <h2>{t(editingSkillId ? "Perbarui keahlian" : "Tambah keahlian")}</h2>
                    <p>{t("Pilih teknologi atau soft skill untuk ditampilkan di portfolio.")}</p>
                  </div>
                  <label className="admin-field">
                    <span className="label">{t("Teknologi atau soft skill")}</span>
                    {editingSkillId ? (
                      <CreatableSelect<TechnologyOption, false>
                        inputId="skill-technology"
                        aria-label={t("Teknologi atau soft skill")}
                        classNamePrefix="tech-select"
                        options={skillSelectGroups}
                        value={selectedSkillOptions[0] ?? (skill.name ? { label: skill.name, value: skill.name } : null)}
                        onChange={(option) => {
                          const nextOptions = option ? [option] : [];
                          setSelectedSkillOptions(nextOptions);
                          chooseTech(option?.value ?? "");
                        }}
                        onCreateOption={createSingleSkillOption}
                        placeholder={locale === "en" ? "Search or type a skill..." : "Cari atau ketik keahlian..."}
                        formatCreateLabel={(value) => locale === "en" ? `Add \"${value}\"` : `Tambah \"${value}\"`}
                        noOptionsMessage={() => locale === "en" ? "No skills found" : "Keahlian tidak ditemukan"}
                        isClearable
                        required
                      />
                    ) : (
                      <CreatableSelect<TechnologyOption, true>
                        inputId="skill-technology"
                        aria-label={t("Teknologi atau soft skill")}
                        classNamePrefix="tech-select"
                        isMulti
                        closeMenuOnSelect={false}
                        options={skillSelectGroups.map((group) => ({
                          ...group,
                          options: group.options.filter((option) => !skills.some((item) => item.name.toLowerCase() === option.value.toLowerCase())),
                        }))}
                        value={selectedSkillOptions}
                        onChange={(options) => updateSelectedSkillOptions([...options])}
                        onCreateOption={createSkillOption}
                        isValidNewOption={(inputValue) => Boolean(inputValue.trim())
                          && !skills.some((item) => item.name.toLowerCase() === inputValue.trim().toLowerCase())
                          && !selectedSkillOptions.some((option) => option.value.toLowerCase() === inputValue.trim().toLowerCase())}
                        placeholder={locale === "en" ? "Search and select multiple skills..." : "Cari dan pilih beberapa keahlian..."}
                        formatCreateLabel={(value) => locale === "en" ? `Add \"${value}\"` : `Tambah \"${value}\"`}
                        noOptionsMessage={() => locale === "en" ? "No skills found" : "Keahlian tidak ditemukan"}
                        required
                      />
                    )}
                    {!editingSkillId && <span className="admin-help">{locale === "en" ? "The dropdown is a catalog. Only selected items you save will appear on the website." : "Dropdown ini adalah katalog. Hanya pilihan yang disimpan yang akan tampil di website."}</span>}
                  </label>
                  <label className="admin-field">
                    <span className="label">{t("Kategori")}</span>
                    <select className="field" value={skill.category} disabled={!editingSkillId && selectedSkillOptions.length > 1} onChange={(event) => setSkill({ ...skill, category: event.target.value })}>
                        {[...techGroups.map(({ category }) => category), "Soft Skills", "Other"].map((category) => <option key={category}>{category}</option>)}
                    </select>
                  </label>
                  <div className="admin-tech-preview">
                    <TechIcon slug={skill.iconSlug} size={24} />
                    <span>{skill.name || t("Pratinjau teknologi")}</span>
                  </div>
                  <label className="admin-field">
                    <span className="label">{t("Tingkat penguasaan")}: {skill.proficiency}%</span>
                    <input type="range" min="10" max="100" step="5" value={skill.proficiency} onChange={(event) => setSkill({ ...skill, proficiency: Number(event.target.value) })} />
                  </label>
                  <div className="admin-form-actions">
                    <button className="btn" disabled={savingSkill}>{savingSkill ? (locale === "en" ? "Saving..." : "Menyimpan...") : <>{editingSkillId ? <Save size={14} /> : <Plus size={14} />}{t(editingSkillId ? "Simpan perubahan" : "Tambah keahlian")}</>}</button>
                    {editingSkillId && <button type="button" className="btn btn-ghost" onClick={() => { setEditingSkillId(null); setSelectedSkillOptions([]); setSkill(initialSkill); }}>{t("Batal")}</button>}
                  </div>
                </form>

                <section className="panel admin-form">
                  <div className="admin-section-intro">
                    <p className="admin-kicker">{t("DAFTAR TEKNOLOGI")}</p>
                    <h2>{t("Keahlian saat ini")} <span className="admin-count">{skills.length}</span></h2>
                    <p>{t("Perbarui atau hapus item yang tampil di website.")}</p>
                  </div>
                  {skills.length ? <div className="admin-item-list">{skills.map((item) => (
                    <div className="admin-item" key={item.id}>
                      <TechIcon slug={item.iconSlug} size={21} />
                      <div className="admin-item-copy"><strong>{item.name}</strong><span>{item.category} · {item.proficiency}%</span></div>
                      <button type="button" className="admin-icon-action" aria-label={`${t("Ubah")} ${item.name}`} onClick={() => { setSkill({ name: item.name, category: item.category, iconSlug: item.iconSlug, proficiency: item.proficiency }); setSelectedSkillOptions([{ label: item.name, value: item.name }]); setEditingSkillId(item.id); }}><ArrowUpRight size={15} /></button>
                      <button type="button" className="admin-icon-action is-danger" aria-label={`${t("Hapus")} ${item.name}`} onClick={() => deleteSkill(item.id)}><Trash2 size={15} /></button>
                    </div>
                  ))}</div> : <p className="admin-empty">{t("Belum ada keahlian. Tambahkan teknologi yang ingin ditampilkan.")}</p>}
                </section>
              </div>
            )}

            {tab === "projects" && (
              <div className="admin-columns admin-project-columns">
                <form onSubmit={saveProject} className="panel admin-form">
                  <div className="admin-section-intro admin-form-heading">
                    <div>
                      <p className="admin-kicker">{t(editingProject ? "UBAH PROYEK" : "PORTFOLIO")}</p>
                      <h2>{t(editingProject ? "Perbarui proyek" : "Tambah proyek")}</h2>
                      <p>{t("Kelola detail karya dan dokumentasi proyek.")}</p>
                    </div>
                    {editingProject && <button type="button" className="btn btn-ghost" onClick={() => { setProject(emptyProject()); projectDescriptionRef.current = ""; setEditingProject(false); setProjectEditorVersion((version) => version + 1); }}>{t("Batal")}</button>}
                  </div>
                  <div className="admin-form-grid">
                    <label className="admin-field">
                      <span className="label">{t("Nama proyek")}</span>
                      <input className="field" required value={project.title} onChange={(event) => setProject({ ...project, title: event.target.value, slug: event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") })} />
                    </label>
                    <label className="admin-field">
                      <span className="label">{t("Slug URL")}</span>
                      <input className="field" required value={project.slug} onChange={(event) => setProject({ ...project, slug: event.target.value })} />
                    </label>
                    <label className="admin-field admin-wide">
                      <span className="label">{t("Ringkasan")}</span>
                      <textarea className="field" rows={2} required value={project.summary} onChange={(event) => setProject({ ...project, summary: event.target.value })} />
                    </label>
                    <div className="admin-field admin-wide">
                      <span className="label" id="project-description-label">{t("Deskripsi lengkap")}</span>
                      <ProjectDescriptionEditor
                        key={`${project.id || "new-project"}-${projectEditorVersion}`}
                        data={project.description}
                        onChange={(description) => { projectDescriptionRef.current = description; }}
                      />
                    </div>
                    <label className="admin-field admin-wide">
                      <span className="label">{t("Peran dalam proyek")}</span>
                      <input className="field" value={project.role} onChange={(event) => setProject({ ...project, role: event.target.value })} />
                    </label>
                    <label className="admin-field">
                      <span className="label">{t("URL gambar sampul")} ({t("Opsional")})</span>
                      <input className="field" value={project.coverUrl} onChange={(event) => setProject({ ...project, coverUrl: event.target.value })} />
                    </label>
                    <label className="admin-field">
                      <span className="label">{t("Demo langsung")} ({t("Opsional")})</span>
                      <input className="field" type="url" value={project.liveUrl} onChange={(event) => setProject({ ...project, liveUrl: event.target.value })} />
                    </label>
                    <label className="admin-field">
                      <span className="label">{t("Repositori")} ({t("Opsional")})</span>
                      <input className="field" type="url" value={project.repoUrl} onChange={(event) => setProject({ ...project, repoUrl: event.target.value })} />
                    </label>
                    <label className="admin-field admin-wide">
                      <span className="label">{t("Teknologi yang digunakan")}</span>
                      <Select<TechnologyOption, true>
                        inputId="project-technologies"
                        aria-label={t("Teknologi yang digunakan")}
                        classNamePrefix="tech-select"
                        isMulti
                        closeMenuOnSelect={false}
                        options={technologySelectGroups}
                        value={project.technologies.map((name) => technologySelectGroups.flatMap((group) => group.options).find((option) => option.value === name) ?? { label: name, value: name })}
                        onChange={(selected) => setProject({ ...project, technologies: selected.map((option) => option.value) })}
                        placeholder={locale === "en" ? "Search and select technologies..." : "Cari dan pilih teknologi..."}
                        noOptionsMessage={() => locale === "en" ? "No technologies found" : "Teknologi tidak ditemukan"}
                      />
                      <span className="admin-help">{locale === "en" ? "Type to search, then click to select or remove a technology." : "Ketik untuk mencari, lalu klik untuk memilih atau menghapus teknologi."}</span>
                    </label>
                    <div className="admin-field admin-wide">
                      <span className="label">{t("Gambar dokumentasi")}</span>
                      <label className="admin-dropzone">
                        <Upload size={17} /> {busy ? t("Mengunggah...") : t("Pilih beberapa gambar")}
                        <input type="file" accept="image/*" multiple disabled={busy} onChange={(event) => uploadFiles(event.target.files)} />
                      </label>
                      <span className="admin-help">{t("Maksimal 20 gambar per unggahan, 8 MB per gambar, total maksimal 64 MB. Bisa unggah lokal saat development; Cloudinary diperlukan untuk production.")}</span>
                      {project.images.length > 0 && <div className="admin-image-grid">{project.images.map((image, index) => (
                        <div className="admin-image-preview" key={`${image.url}-${index}`}>
                          <img src={image.url} alt={`Dokumentasi proyek ${index + 1}`} />
                          <button type="button" aria-label={`Hapus gambar ${index + 1}`} onClick={() => setProject({ ...project, images: project.images.filter((_, imageIndex) => imageIndex !== index) })}><Trash2 size={13} /></button>
                        </div>
                      ))}</div>}
                    </div>
                    <label className="admin-featured admin-wide"><input type="checkbox" checked={project.featured} onChange={(event) => setProject({ ...project, featured: event.target.checked })} /> {t("Tandai sebagai proyek unggulan")}</label>
                  </div>
                  <div className="admin-form-actions"><button className="btn" disabled={busy}><Save size={14} />{t(editingProject ? "Simpan perubahan" : "Simpan proyek")}</button></div>
                </form>

                <section className="panel admin-form">
                  <div className="admin-section-intro">
                    <p className="admin-kicker">{t("KARYA YANG DITAMPILKAN")}</p>
                    <h2>{t("Proyek")} <span className="admin-count">{projects.length}</span></h2>
                    <p>{t("Proyek ini terlihat oleh pengunjung website.")}</p>
                  </div>
                  {projects.length ? <div className="admin-project-list">{projects.map((item) => {
                    const imageSources = getProjectImageSources(item.coverUrl, item.images);
                    const liveUrl = safeExternalUrl(item.liveUrl);
                    const repoUrl = safeExternalUrl(item.repoUrl);
                    return (
                      <article className="admin-project-item" key={item.id}>
                        {imageSources.length > 0 && (
                          <ProjectCoverImage
                            sources={imageSources}
                            alt=""
                            className="admin-project-cover"
                            fallbackLabel={t("Pratinjau gambar tidak tersedia")}
                          />
                        )}
                        <div className="admin-project-copy">
                          <strong>{item.title}</strong>
                          <p>{item.summary}</p>
                          <span>{item.images.length} {locale === "en" ? "documentation images" : "gambar dokumentasi"}{item.featured ? ` · ${t("Unggulan")}` : ""}</span>
                          {(liveUrl || repoUrl) && <div className="admin-project-links">
                            {liveUrl && <a href={liveUrl} target="_blank" rel="noreferrer"><ExternalLink size={12} />{t("Demo langsung")}</a>}
                            {repoUrl && <a href={repoUrl} target="_blank" rel="noreferrer"><Github size={12} />{t("Repositori")}</a>}
                          </div>}
                          <div className="admin-item-actions">
                            <button type="button" onClick={() => { const normalizedProject = normalizeProject(item); projectDescriptionRef.current = normalizedProject.description; setProject({ ...normalizedProject, images: normalizedProject.images.map(({ url, publicId, caption }) => ({ url, publicId, caption })) }); setEditingProject(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t("Ubah")}</button>
                            <button type="button" className="is-danger" onClick={() => deleteProject(item.id)}>{t("Hapus")}</button>
                          </div>
                        </div>
                      </article>
                    );
                  })}</div> : <p className="admin-empty">{t("Belum ada proyek. Tambahkan karya pertama Anda menggunakan formulir ini.")}</p>}
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
