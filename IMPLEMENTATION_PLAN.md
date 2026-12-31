# NgeBekasinYuk | Rencana peningkatan dan verifikasi

30 Desember 2026 · Cabang `fix/qa-critical-ui-functional` · Titik awal `647fd58`

Pemilik menyetujui eksekusi seluruh fase dan memilih mempertahankan Inter, komposisi, serta navigasi. Terapkan antislop DURING. Hasil aktual dan batas cakupan dicatat di [laporan QA](docs/QA.md).

| Fase | Pekerjaan | Bukti yang diperlukan |
| --- | --- | --- |
| 1. Inventaris | Cocokkan dokumen dengan 22 halaman, 29 handler awal, alur per peran, provider dan arsip audit. | Peta rute dan sumber data, versi runtime, perubahan terpisah dari riwayat. |
| 2. Lingkungan | Isolasi PostgreSQL Docker, unggahan dan konfigurasi demo. Cek instalasi, migrasi, seed dan audit dependensi. | Database uji baru, status migrasi, proses dapat diulang tanpa reset data pengguna. |
| 3. Belanja | Perbaiki katalog, filter, urutan, pemuatan ulang, kartu produk dan perpindahan halaman. | Uji kueri, keadaan kosong/gagal, akses detail, tautan balik dan pembelian. |
| 4. Integritas transaksi | Telusuri pemilik perubahan status dari antarmuka sampai Prisma. Prioritaskan inkonsistensi sengketa, pesanan dan dasbor. Pisahkan simulasi dari operasi nyata. | Uji otorisasi, persistensi, saldo dan konflik, termasuk jalur gagal. |
| 5. Akses dan interaksi | Perkuat kerangka aplikasi, tema, ukuran sentuh, fokus, dialog, navigasi, kejelasan formulir dan status demo. | Pemeriksaan papan ketik, zoom, kontras, responsif dan galat konsol. |
| 6. Regresi | Jalankan lint, tipe, Vitest, build, Playwright, periksa tampilan lintas ukuran dan peran. Perbaiki penyebab kegagalan dan ulangi. | Catat jumlah lulus, gagal, lewati, serta lingkungan pengujian. |
| 7. GitHub | Rapikan README dan panduan teknis, bedakan arsip, ambil tangkapan layar aplikasi berjalan dan periksa tautan. | Galeri per rute, instruksi reproduksi dan batas rilis. |

## Arah desain

Marketplace gadget bekas dengan harga dan kondisi sebagai fokus. ENERGY 2 / RHYTHM 2 / MOTION 1. Variasi 5, gerak 2, kepadatan 6 dari 10. Penilaian desain DFII 14 (4 + 5 + 4 + 4 kurang 3) dan kelayakan komponen bersama FFCI 9 (5 + 5 + 4 − 3 − 2). Angka ini pertimbangan desain, bukan pengukuran performa.

- Inter mempertahankan bentuk angka harga dan keterbacaan tabel. Pertahankan susunan banner, kategori, iklan yang bisa dinego dan daftar utama. Kartu seragam memudahkan perbandingan barang.
- Biru menunjukkan tindakan utama, hijau untuk status rekening bersama, oranye untuk menjual. Gunakan varian lebih gelap di atas putih dan lebih terang di permukaan gelap.
- Ikon produk membedakan kategori. Panah untuk berpindah, tanda status untuk kondisi, bayangan untuk lapisan yang menutupi konten. Jarak rapat di dalam satu iklan dan lebih lebar antarbagian membedakan kelompok informasi.
- Prioritaskan fokus, ruang untuk navigasi bawah, ukuran sentuh 44 piksel, dan transisi singkat pada perubahan keadaan. Gunakan aset proyek dan tangkapan layar aktual dari data uji.

## Pelaksanaan dan batas

Pisahkan pekerjaan katalog, transaksi, navigasi dan QA agar perubahan dapat diperiksa per domain. Gunakan pemeriksaan deterministik sebelum tinjauan silang. Jalankan pengujian yang mengubah fixture secara berurutan. Jangan mengaktifkan layanan uang, verifikasi identitas asli, merge, deploy atau jadwal otomatis. Hasil lokal tidak membuktikan CI commit final, staging atau produksi.

Gunakan Next.js App Router dan Prisma yang ada. Tidak ada proyek Rails atau aplikasi native Apple yang perlu dibuat. Tidak ada referensi untuk kloning piksel. Gunakan WebKit untuk melengkapi Chromium. Pertahankan histori laporan dan bukti mentah. Tandai pemeriksaan yang belum terbukti.
