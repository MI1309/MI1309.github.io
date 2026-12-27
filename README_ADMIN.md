Server admin untuk MI1309.github.io

## Mulai cepat (lokal)

1. Salin `.env.example` menjadi `.env`, lalu isi nilainya. Buat hash bcrypt untuk kata sandi:

```bash
node -e "const bcrypt=require('bcrypt'); console.log(bcrypt.hashSync(process.argv[1],10));" your-password
```

2. Pasang dependensi, build halaman admin JSX, lalu jalankan server:

```bash
npm install
npm run build
npm start
```

3. Buka rute admin tersembunyi yang ditampilkan di output server, misalnya `http://localhost:3000/admin/super-secret-route-123/login`.

## Catatan dan keamanan

- Antarmuka admin JSX dibuat dengan `npm run build`. Express menyajikan halaman hasil build melalui rute admin tersembunyi dan menangani API sesi. Jangan jalankan server admin di internet publik tanpa TLS.
- Atur `SESSION_SECRET` dengan nilai rahasia yang kuat di production dan aktifkan `cookie.secure` (HTTPS).
- Halaman admin **Pengelola Proyek** menyediakan tindakan untuk menambah, mengubah, menghapus, dan menyimpan semua baris di `/projects/`.
- Semua baris proyek disimpan di `data/archive.json`, termasuk metadata tabel JBook. Konten studi kasus di `/projects/jbook/` tetap disimpan di `app/data/projects.js`.
- Setiap baris yang dikelola mendukung `title`, `year`, `madeAt`, `description`, `technologies` (array), `url`, dan `slug` opsional untuk menautkan ke studi kasus yang sudah ada.
- Pada konfigurasi Vercel, tindakan simpan akan mengirim pemicu ke GitHub Action `update-archive`. Tabel proyek statis akan diperbarui setelah workflow tersebut melakukan commit pada berkas JSON dan deployment situs selesai.

## Deploy frontend ke GitHub Pages

- GitHub Pages hanya mendukung situs statis — kode server (Express) tidak dapat dijalankan di sana. Anda dapat men-deploy situs (HTML/CSS/JS dan `data/archive.json`) ke GitHub Pages seperti biasa (branch `gh-pages` atau `main`/`docs/`, sesuai pengaturan repositori).

## Rekomendasi konfigurasi: admin privat, frontend di GitHub Pages

1. Host situs statis di GitHub Pages (push repositori). GitHub Pages akan menyajikan `data/archive.json` sebagai berkas statis.
2. Jalankan server admin Express di mesin terpisah (lokal/VPS). Atur GitHub Personal Access Token (PAT) dan `GITHUB_REPO` di `.env`:

```
GITHUB_REPO=youruser/yourrepo
GITHUB_PAT=ghp_... (PAT dengan cakupan `repo` untuk memicu dispatch)
```

3. Server admin akan memanggil GitHub API untuk mengirim event `repository_dispatch` bernama `update-archive`. GitHub Actions workflow (`.github/workflows/update-archive.yml`) akan menerima event tersebut, menulis `data/archive.json`, lalu melakukan commit dan push perubahan — yang akan memperbarui konten GitHub Pages.

Catatan keamanan untuk alur ini:

- Simpan `GITHUB_PAT` sebagai rahasia dan hanya di server admin (jangan letakkan di kode sisi klien atau commit ke repositori).
- Gunakan PAT dengan cakupan minimum (`repo`) dan rotasi token jika bocor.
- Pastikan server admin menggunakan HTTPS dan session secret yang kuat.

Jika memilih alur kerja lokal sepenuhnya (tanpa Actions), server admin dapat menulis `data/archive.json` secara lokal dan Anda dapat melakukan push perubahan secara manual dari mesin tempat server dijalankan.

## Deploy admin Next.js di Vercel

1. Push repositori ke GitHub dan deploy sebagai proyek Next.js di Vercel.
2. Di Vercel Storage, buat **public Blob store** dan hubungkan ke proyek ini untuk Production. Hubungkan juga Development jika Anda akan menguji unggahan secara lokal melalui Vercel CLI.
3. Di Project Settings → Environment Variables, atur `ADMIN_PASSWORD_HASH` (hash bcrypt) dan `JWT_SECRET` (secret untuk penandatanganan acak) di Production.
4. Lakukan redeploy setelah menghubungkan storage atau mengubah environment variables.
5. Buka `/admin/login/`; halaman pengelola proyek ada di `/admin/project/`. PDF resume disimpan di Vercel Blob dan disajikan melalui `/api/resume/file`.

Vercel Blob menggunakan kuota Hobby yang disertakan selama pemakaian masih dalam batas bulanan. SDK melakukan autentikasi menggunakan konfigurasi Vercel OIDC dari store yang terhubung atau `BLOB_READ_WRITE_TOKEN`.

Catatan keamanan dan persistensi:

- Jadikan Blob store publik hanya karena resume yang diunggah memang dimaksudkan untuk dapat dilihat publik. Kredensial untuk menulis ke Blob tetap disimpan di sisi server.
- Unggah dan penghapusan resume menggunakan Blob dan tidak memerlukan kredensial GitHub.
- Perubahan arsip proyek tetap memerlukan `GITHUB_REPO` dan `GITHUB_PAT` untuk memicu GitHub Action yang sudah tersedia. Filesystem Vercel tidak persisten, sehingga perubahan arsip tidak dapat disimpan secara lokal oleh function yang di-deploy.
- Mutasi API tetap dilindungi oleh cookie JWT admin.
