# NgeBekasinYuk

Marketplace gadget bekas tempat pembeli bisa membandingkan kondisi barang, menawar di chat, dan memeriksa paket sebelum melepas dana ke penjual.

[Galeri 22 halaman](docs/GALERI.md) · [Menjalankan web](apps/web/README.md) · [Alur transaksi](docs/engineering/STATUS.md) · [Hasil QA](docs/QA.md) · [Rencana implementasi](IMPLEMENTATION_PLAN.md)

![Beranda NgeBekasinYuk dengan pencarian, kategori dan harga gadget yang bisa dinego](docs/screenshots/beranda.jpg)

> **Lingkungan demo.** Akun, barang, ulasan, saldo dan transaksi di galeri memakai data uji. Pembayaran, pengiriman dan pencairan uang memakai simulasi. Jangan melakukan transfer atau mengirim dokumen identitas.

## Dari iklan sampai pemeriksaan paket

| Pilih barang | Sepakati harga | Periksa pesanan |
| :--- | :--- | :--- |
| [![Detail kamera dan galeri kondisi](docs/screenshots/produk-ponsel.jpg)](docs/screenshots/produk.jpg) | [![Diskusi harga dengan penjual](docs/screenshots/negosiasi-ponsel.jpg)](docs/screenshots/negosiasi.jpg) | [![Waktu pemeriksaan di detail pesanan](docs/screenshots/inspeksi-ponsel.jpg)](docs/screenshots/inspeksi.jpg) |
| Bandingkan harga dan kondisi. Simpan iklan ke favorit. | Ajukan tawaran atau beli dengan harga yang tercantum. | Periksa barang dalam 48 jam. Konfirmasi penerimaan atau laporkan masalah. |

Penjual dapat memasang iklan, mengelola persediaan dan memeriksa saldo tertahan. Jika ada sengketa, kedua pihak bisa memberi keterangan tertulis. Admin meninjau tiket dan mengesahkan putusan dengan verifikasi tambahan.

## Menjalankan demo lokal

Gunakan PowerShell, Docker Desktop dengan kontainer Linux, Node.js 22 dan pnpm 9.0.0. Jalankan dari akar repo.

```powershell
pnpm install --frozen-lockfile
./scripts/qa.ps1 setup
./scripts/qa.ps1 seed
./scripts/qa.ps1 build
./scripts/qa.ps1 start
```

Buka [localhost:3327](http://localhost:3327). Untuk mencoba akun baru, pilih **Daftar**. Lihat [panduan pengujian](apps/web/README.md) sebelum menjalankan seed ulang karena perintah itu menghapus data demo sebelumnya.

## Susunan proyek

| Bagian | Lokasi | Tanggung jawab |
| --- | --- | --- |
| Next.js 16.4.6 dan React 19 | [App Router](apps/web/src/app) | 22 halaman serta 32 berkas route API |
| Transaksi | [Domain](apps/web/src/domain) | Reservasi, tawaran, perhitungan rupiah, escrow dan sengketa |
| PostgreSQL 16 | [Skema Prisma](apps/web/prisma/schema.prisma) · [Migrasi](apps/web/prisma/migrations) | Status pesanan, buku besar, ulasan dan notifikasi |
| Tampilan | [Komponen](apps/web/src/components) · [Tema](apps/web/src/app/globals.css) | Inter lokal, tema terang dan gelap, navigasi ponsel |
| Verifikasi | [Tes](apps/web/test) · [Workflow CI](.github/workflows/ci.yml) | Vitest, Playwright dan pemeriksaan perubahan |

## Dokumentasi

[Indeks teknis dan arsip](docs/README.md) membedakan spesifikasi awal, perilaku saat ini dan bukti historis. Lihat [batas rilis](docs/engineering/STATUS.md#sebelum-rilis-publik) untuk layanan eksternal yang masih perlu diuji.
