# Panduan Migrasi Database Portfolio

Panduan ini memindahkan database portfolio beserta akun admin yang sudah ada ke komputer lain. File `.dump` mencakup profil, skill, proyek, pengalaman kerja, gambar proyek, dan data admin.

> **Penting:** file backup berisi data portfolio dan hash password admin. Simpan secara privat, jangan unggah ke Git atau bagikan secara publik. Folder `backups/` sudah masuk `.gitignore`.

## 1. Ekspor dari komputer asal

Pastikan PostgreSQL sedang berjalan, lalu buka PowerShell di folder project dan jalankan:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\scripts\export-database.ps1
```

Perintah ini hanya mengubah execution policy untuk jendela PowerShell saat ini. File backup akan dibuat di folder `backups/`, dengan nama seperti `fauzan-portfolio-20261127-162828.dump`.

Salin file `.dump` tersebut dengan media privat ke komputer tujuan. Jangan salin file `.env` dari komputer asal; file itu berisi pengaturan dan kredensial lokal.

## 2. Siapkan komputer tujuan

1. Pasang versi Node.js yang disyaratkan project dan PostgreSQL.
2. Salin atau clone source code project ke komputer tujuan.
3. Jalankan `npm.cmd install` dari folder project.
4. Buat database PostgreSQL kosong, misalnya `fauzan_portfolio`.
5. Buat file `.env` lokal dan atur `DATABASE_URL` agar mengarah ke database **tujuan**. Contoh format:

   ```env
   DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/fauzan_portfolio?schema=public"
   ```

   Ganti username dan password dengan kredensial PostgreSQL pada komputer tujuan. Jangan simpan kredensial sungguhan di dokumentasi atau Git.
6. Salin file `.dump` ke folder `backups/` di project tujuan. Jika folder tersebut belum ada, buat folder `backups` terlebih dahulu.

## 3. Impor ke database tujuan

Gunakan nama file backup yang benar-benar disalin:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\scripts\import-database.ps1 .\backups\fauzan-portfolio-YYYYMMDD-HHMMSS.dump
```

Ganti `YYYYMMDD-HHMMSS` dengan bagian tanggal dan waktu dari nama file backup. Script menampilkan host dan nama database tujuan, lalu meminta konfirmasi dengan mengetik `IMPORT`.

**Impor mengganti tabel dan data portfolio di database tujuan.** Gunakan database yang kosong atau pastikan isinya memang boleh diganti. Database asal tidak diubah oleh proses impor.

## 4. Login dan jalankan project

Setelah impor berhasil:

1. Jangan jalankan `npm.cmd run db:seed` kecuali memang ingin seed mengubah akun admin.
2. Generate Prisma Client untuk source code lokal:

   ```powershell
   npx.cmd prisma generate
   ```
3. Jalankan project dengan `npm.cmd run dev`.
4. Buka `/admin/login` dan gunakan username serta password admin yang sama seperti di komputer asal.

Hash password admin ikut tersimpan dalam backup, tetapi password aslinya tidak dapat dibaca dari file backup. Jika password admin di komputer asal sudah tidak diketahui, lakukan reset password terpisah sebelum membuat backup.

## File terkait

- Export database: `scripts/export-database.ps1`
- Import database: `scripts/import-database.ps1`
- Konfigurasi lokal: `.env` (jangan dipindahkan atau di-commit)
