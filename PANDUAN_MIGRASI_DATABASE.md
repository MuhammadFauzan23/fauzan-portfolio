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

## Migrasi file lokal ke Cloudinary

Migrasi ini mempertahankan file di `public/uploads` dan hanya memproses file lokal yang masih dirujuk oleh kolom URL pada tabel profil, proyek, gambar proyek, dan pengalaman. File lokal yang tidak lagi dirujuk dilaporkan, tetapi tidak diunggah atau dihapus.

1. Pastikan `.env` menunjuk ke database PostgreSQL **sumber yang berisi data portfolio** dan berisi ketiga credential Cloudinary: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET`. Jangan jalankan migrasi terhadap database tujuan yang masih kosong; pastikan data sudah berada di database yang dipilih terlebih dahulu.
2. Buat **backup PostgreSQL penuh** terlebih dahulu:

   ```powershell
   .\scripts\export-database.ps1
   ```

3. Lihat rencana migrasi tanpa mengubah apa pun:

   ```powershell
   npm.cmd run migrate:uploads -- --dry-run
   ```

   Dry-run adalah mode default. Periksa jumlah baris database, jumlah file dan daftar file yang tidak direferensikan sebelum melanjutkan. Jika jumlah baris portfolio nol atau tidak ada URL `/uploads/...` yang ditemukan, pastikan `DATABASE_URL` mengarah ke database yang berisi data sumber; jangan lanjutkan dengan `--apply`.
4. Jalankan migrasi setelah backup dan konfigurasi dipastikan benar:

   ```powershell
   npm.cmd run migrate:uploads -- --apply
   ```

   Sebelum upload pertama, skrip membuat snapshot JSON tabel yang disentuh di `backups/`. Skrip mengunggah gambar sebagai resource gambar dan dokumen sebagai resource raw, kemudian memperbarui URL yang cocok di PostgreSQL. Jika terjadi kegagalan, jalankan kembali setelah memperbaiki penyebabnya; file Cloudinary yang sama memakai ID stabil agar tidak membuat salinan baru.
5. Periksa hasil pada website dan Cloudinary. **Jangan hapus `public/uploads`** sampai semua URL terverifikasi dan backup tersimpan dengan aman.

Skrip migrasi: `scripts/migrate-local-uploads-to-cloudinary.ts`. Backup snapshot JSON hanya tambahan dan bukan pengganti dump PostgreSQL penuh.
