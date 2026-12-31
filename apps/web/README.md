# Menjalankan NgeBekasinYuk

[Beranda repo](../../README.md) · [Galeri](../../docs/GALERI.md) · [Laporan QA](../../docs/QA.md)

## Lingkungan terisolasi

Jalankan perintah di akar monorepo. [Skrip QA](../../scripts/qa.ps1) meneruskan konfigurasi lewat lingkungan proses, memakai Postgres 16 di `127.0.0.1:15437` dan mengikat Next.js ke `localhost:3327`. Folder lokal `apps/web/.next-qa` menyimpan konfigurasi privat dan unggahan uji. Jangan membagikannya. Kontainer `nby-qa-local` terpisah dari Compose pengembangan.

| Perintah | Efek |
| --- | --- |
| `pnpm install --frozen-lockfile` | Memasang dependensi dari lockfile pnpm 9.0.0 |
| `./scripts/qa.ps1 setup` | Membuat atau menyalakan kontainer, memvalidasi Prisma, membangkitkan klien, menerapkan migrasi dan memeriksa status |
| `./scripts/qa.ps1 seed` | Mengganti data uji di nby_qa dengan [fixture](prisma/seed.ts). Hindari menjalankan seed langsung terhadap database lain |
| `./scripts/qa.ps1 dev` | Menjalankan server pengembangan |
| `./scripts/qa.ps1 build` lalu `./scripts/qa.ps1 start` | Menjalankan bundle teroptimasi dengan APP_ENV=test |
| `docker stop nby-qa-local` | Menghentikan database setelah server dihentikan lewat Ctrl+C |

Pilih satu mode server. Tes integrasi dan E2E mengubah data. Jalankan satu rangkaian pada satu waktu dengan seed baru. Untuk melihat katalog, gunakan akun tamu. Akun pembeli, penjual dan admin untuk uji lokal didefinisikan di fixture. Hindari menyalin kunci TOTP atau sesi ke laporan.

## Pemeriksaan

```powershell
pnpm --filter web exec eslint . --max-warnings=0
pnpm --filter web run typecheck
pnpm audit --prod
./scripts/qa.ps1 test
pnpm --filter web exec playwright install chromium webkit
```

Dengan server teroptimasi tetap berjalan, buka terminal kedua di akar proyek.

```powershell
./scripts/qa.ps1 seed
./scripts/qa.ps1 browser
./scripts/qa.ps1 seed
$env:QA_WEBKIT = "1"
./scripts/qa.ps1 browser
Remove-Item Env:QA_WEBKIT
```

## Memperbarui tangkapan layar

Gunakan Python 3 dengan Playwright di lingkungan virtual. Skrip memakai akun fixture dan membuat percakapan serta pesanan menunggu pembayaran. Pastikan lingkungan demo terisolasi aktif dan server di port 3327 berasal dari proyek ini.

```powershell
python -m venv apps/web/.next-qa/python
$python = "apps/web/.next-qa/python/Scripts/python.exe"
& $python -m pip install playwright
& $python -m playwright install chromium --only-shell
./scripts/qa.ps1 seed
& $python scripts/gallery.py
```

Periksa keluaran OVERFLOW, PAGE ERROR dan CONSOLE serta tinjau JPEG di [galeri](../../docs/screenshots). Beberapa gambar iklan contoh berasal dari host eksternal. Koneksi internet diperlukan untuk memuatnya pertama kali.
