# Strategi pengujian

[Perintah lengkap](../../apps/web/README.md) · [Hasil lokal](../QA.md) · [Workflow GitHub](../../.github/workflows/ci.yml)

Mulai dengan instalasi terkunci, validasi Prisma dan migrasi pada PostgreSQL khusus pengujian. Simpan rahasia lokal di direktori yang diabaikan Git. Jalankan lint, pemeriksaan tipe dan audit dependensi produksi.

| Lapisan | Apa yang diuji | Cara memeriksa kegagalan |
| --- | --- | --- |
| [Unit](../../apps/web/test/unit) | Aturan domain, metadata, nilai dan validasi | Cocokkan masukan dengan keluaran yang diharapkan |
| [Integrasi](../../apps/web/test/integration) | Transaksi, otorisasi, konflik dan idempotensi | Bandingkan status HTTP dengan baris pesanan, ulasan dan buku besar |
| [Browser](../../apps/web/test/e2e) | Sesi, keyboard, katalog, pembelian, penjualan dan mediasi | Tinjau halaman saat gagal dan permintaan jaringan. Ulangi dengan data awal yang sama |
| [Tampilan](../../scripts/gallery.py) | Respons halaman, URL, landmark utama dan lebar dokumen | Cari OVERFLOW, PAGE ERROR dan CONSOLE di keluaran. Periksa juga navigasi yang menutupi tombol |

Gunakan satu pekerja Playwright. Setiap mesin browser memerlukan seed baru karena putusan admin mengakhiri sengketa. Jalankan pengambilan gambar sesudah tes, juga dengan seed baru. Hindari berbagi database dengan proses lain.

CI menjalankan Chromium dengan server pengembangan. Pengujian lokal memakai bundle hasil build dan mencakup WebKit. Periksa status workflow pada SHA yang ditinjau. Jejak Playwright dapat memuat sesi dan data formulir, jadi jangan unggah mentah ke repositori.
