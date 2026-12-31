# Verifikasi lokal · 31 Desember 2026

[Menjalankan ulang](../apps/web/README.md) · [Galeri](GALERI.md) · [Strategi](engineering/TEST_STRATEGY.md) · [Batas rilis](engineering/STATUS.md#sebelum-rilis-publik)

Windows, Node.js 22.23, pnpm 9, PostgreSQL 16 di Docker. Server Next.js memakai hasil build lokal di port 3327 dengan APP_ENV=test. Seed dijalankan pada database nby_qa sebelum setiap rangkaian browser.

## Hasil

| Pemeriksaan | Hasil |
| --- | --- |
| Instalasi terkunci, validasi Prisma, migrasi | Berhasil, 8 migrasi |
| ESLint tanpa peringatan, TypeScript, build | Lulus |
| Audit dependensi produksi | Tidak ada temuan saat pengujian setelah penyesuaian semver |
| Vitest dengan PostgreSQL | 224 lulus dari 224, 41 berkas |
| Playwright Chromium | 33 lulus dari 33 |
| Playwright WebKit | 33 lulus dari 33 |
| Tata letak Chromium | 22 halaman × 5 lebar, 45 gambar |

## Alur yang diuji

- **Tamu** mencari iklan, membatalkan filter dengan Escape, menguji rentang harga, memuat ulang URL, beralih tema, membuka FAQ dengan keyboard dan mendaftar.
- **Pembeli** menawar di dua sesi, memilih pengiriman, membuka chat dari pesanan, membayar dengan simulasi, memeriksa barang, menyelesaikan pesanan dan menyimpan ulasan. Tes integrasi memeriksa kiriman ulasan ganda.
- **Penjual** mengunggah foto, menerbitkan iklan dan memeriksa visibilitas di pencarian. Tes dompet memeriksa PIN, pencairan demo dan penolakan rekening milik akun lain.
- **Admin** menyelesaikan dua kasus berbeda dengan alasan dan TOTP. Satu putusan mengembalikan dana, satu lagi melepas dana ke penjual. Tes juga memeriksa pembatasan peran dan otorisasi sekali pakai.

## Tinjauan antarmuka

**Tata letak.** Pemeriksaan lebar dokumen pada 320, 375, 768, 1024 dan 1440 piksel dilengkapi peninjauan gambar. Navigasi bawah sebelumnya menutupi aksi pembayaran. Letak tombol dan posisi awal chat diperbaiki. Pengukuran lebar saja tidak mendeteksi semua tumpang tindih.

**Kontras.** Sampel teks di atas putih memakai biru #0055C9 (6,68∶1), oranye #994000 (6,80∶1) dan abu #535F72 (6,47∶1). Inter dan susunan katalog dipertahankan. Sampel ini belum mencakup semua kombinasi latar, foto, status dan tema.

**Interaksi.** WebKit Windows tidak mengirim cookie Secure melalui HTTP lokal. Pengecualian memerlukan APP_ENV=test, URL persis http://localhost:3327 dan QA_LOCAL_HTTP=1 sekaligus. Formulir akun dan putusan menunggu React siap. Pemicu filter mengambil fokus sebelum dialog dibuka sehingga Escape mengembalikan fokus.

**Bahasa dan data.** Mode uji terlihat pada aplikasi. Latihan verifikasi tidak meminta dokumen asli atau memberi hak akses. Mediasi memakai keterangan tertulis. Notifikasi menampilkan 50 entri terbaru untuk akun aktif. Isi galeri memakai data contoh.

## Regresi dan pemeriksaan ulang

WebKit sempat lulus 26 dari 33 skenario. Sesudah koreksi fokus dan kesiapan komponen, 30 lulus. Tiga kegagalan tersisa memakai formulir pendaftaran yang sama. Atribut inert pada formulir belum cukup untuk mencegah pengisian terlalu dini. Menonaktifkan input sampai React siap memperbaiki ketiganya. Pemuatan awal tautan pencarian juga dibatasi setelah WebKit melaporkan galat saat navigasi. Kedua rangkaian terakhir lulus penuh tanpa pengulangan otomatis.

Galeri diambil sebelum perubahan terakhir pada kesiapan input dan pemuatan awal tautan. Tidak ada perubahan desain setelah pengambilan gambar.

## Batas bukti

Hasil ini berlaku untuk lingkungan lokal. Status GitHub Actions mengikuti SHA masing-masing. Belum ada pengujian perangkat fisik, pembaca layar lengkap, audit WCAG menyeluruh, uji beban produksi, staging, atau transaksi dengan penyedia nyata. Matriks halaman menguji rute dan ukuran yang disebutkan, bukan setiap kombinasi akun, tombol dan keadaan jaringan.
