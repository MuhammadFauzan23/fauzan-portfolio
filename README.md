# Fauzan — Developer Portfolio CMS

An elegant, responsive, Indonesian-language developer portfolio with a protected content-management dashboard. The public site and CMS use the same PostgreSQL data, so profile details, technology skills, projects and project galleries can be updated without editing source code.

## Fixed runtime

- **Node.js: exactly `24.20.0`**
- npm: 10 or newer
- Next.js 15 + React 19 + TypeScript
- Tailwind CSS 4
- PostgreSQL + Prisma 6
- Cloudinary for persistent image storage

The repository includes `.nvmrc`, `.node-version`, a `package.json` engine declaration and a preinstall version check. `npm install` intentionally stops if the active Node version is not exactly `24.20.0`.

## Features

### Public portfolio
- Minimalist editorial-style responsive layout
- Hero profile, about, expertise, selected projects and contact sections
- Technology icons linked to the selected technology catalog
- Project cover images and multi-photo documentation strips
- GitHub, LinkedIn, email and CV links
- Dynamic page metadata and semantic section structure

### Admin CMS
- Protected administrator login
- Update profile, headline, location, bio, avatar URL, CV and social links
- Upload CV and cover-letter PDFs (up to 10 MB per document); local development can save documents locally, while production requires Cloudinary
- Add and edit skills from a technology dropdown; matching Simple Icons icon is selected automatically
- Organize skills by category and proficiency
- Create, edit and delete projects
- Select multiple technologies per project
- Upload multiple project documentation photos (up to 20 per request, 8 MB per image and 64 MB total; local disk in development, Cloudinary in production)
- Publish featured projects on the homepage

## 1. Requirements

Install Node.js **24.20.0** (64-bit) and PostgreSQL. Create a Cloudinary account for persistent project image uploads.

Verify Node:

```powershell
node -v
# v24.20.0
npm.cmd -v
```

Official Node.js downloads: https://nodejs.org/en/download

## 2. Configure the application (Windows PowerShell)

Extract the ZIP, open the project directory, then run:

```powershell
cd fauzan-portfolio
npm.cmd install
Copy-Item .env.example .env
```

Edit `.env`:

- `DATABASE_URL`: PostgreSQL connection string.
- `AUTH_SECRET`: long random secret (at least 32 random bytes).
- `ADMIN_USERNAME`: initial administrator username.
- `ADMIN_PASSWORD`: initial administrator password (minimum 12 characters).
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials.
- `GOOGLE_TRANSLATE_API_KEY`: optional Google Cloud Translation API key. Enable Cloud Translation API and billing in Google Cloud, then add the key to `.env` to use the admin's Indonesian-to-English translate button. Keep this key server-side; do not prefix it with `NEXT_PUBLIC_`.
- `NEXT_PUBLIC_SITE_URL`: public production domain, for example `https://portfolio.example.com`. Used for canonical URLs, sitemap, and social metadata.

Create a PostgreSQL database named `fauzan_portfolio`, then initialize it:

```powershell
npx.cmd prisma db push
npx.cmd prisma generate
npm.cmd run db:seed
npm.cmd run dev
```

## Move the database to another computer

Panduan langkah demi langkah berbahasa Indonesia tersedia di [PANDUAN_MIGRASI_DATABASE.md](PANDUAN_MIGRASI_DATABASE.md).

Export the current database on the source computer:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\export-database.ps1
```

Copy the generated `.dump` file from the ignored `backups` folder to the home computer. Install PostgreSQL command-line tools there, configure that computer's `.env` with its own destination `DATABASE_URL`, and create the empty destination database. Then import the dump:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\import-database.ps1 .\backups\fauzan-portfolio-YYYYMMDD-HHMMSS.dump
```

The import asks for the literal confirmation `IMPORT` because it replaces data in the destination database. It restores the profile, skills, projects, experiences, images, and existing admin record; use the same admin username and password as on the source database. Keep `.env` and dump files private. Do not run `npm.cmd run db:seed` after importing unless you intentionally want the seed configuration to reset the admin password.

Open:

- Public website: http://localhost:3000
- Admin login: http://localhost:3000/admin/login

## 3. Publish

Suggested production services:

- Next.js application: Vercel
- PostgreSQL: Neon or Supabase
- Image storage: Cloudinary
- Source control: GitHub

Set the Vercel project's Node.js version to **24.x** and configure all environment variables in Project Settings. Use a production PostgreSQL database and run `npx prisma db push` against it before the first production deployment. Redeploy after setting environment variables.

## Security and content notes

- Never commit `.env` or expose `AUTH_SECRET` / Cloudinary API secret.
- Replace the initial admin username and password before deployment.
- Use a strong unique production `AUTH_SECRET`.
- `AUTH_SECRET` must contain at least 32 bytes. The application rejects missing or weak secrets rather than using a built-in fallback.
- Cloudinary is required for persistent image uploads. Vercel's local filesystem is not persistent for uploaded media.
- The profile avatar can be uploaded from the profile editor or set using a hosted image URL. CV and cover-letter PDFs can be uploaded from the profile editor (local disk in development; Cloudinary in production); project galleries support the integrated multi-file uploader.
- Automatic profile translation is available from the admin profile editor when `GOOGLE_TRANSLATE_API_KEY` is configured. Translations are filled into English fields for review and must then be saved with **Simpan profil**.
- Before publishing, complete the profile, contact links, work experience, skills, and project entries from `/admin/login`; blank contact links, experience, and projects are intentionally not fabricated.
- Only publish work screenshots and documentation that you are authorized to share. Redact confidential company information, customer names, drawings, project identifiers and personal data.

## Main structure

```text
src/app                 Public website, admin login and API routes
src/components          Admin CMS, public interactions, and reusable UI components
src/lib                 Prisma client, auth and technology catalog
prisma/schema.prisma    PostgreSQL data model (including work experience)
prisma/seed.ts          Initial admin account and profile; skills/projects are added by the admin
scripts                 Node runtime version check
```
