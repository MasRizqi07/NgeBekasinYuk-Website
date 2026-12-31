# Panduan NgeBekasinYuk

[Beranda repo](../README.md) · [Galeri](GALERI.md) · [QA lokal](QA.md)

## Mulai dari sini

| Tujuan | Bacaan |
| --- | --- |
| Menjalankan demo dengan PostgreSQL sendiri | [Instalasi dan perintah PowerShell](../apps/web/README.md) |
| Menelusuri layar pembeli, penjual dan admin | [22 halaman dalam dua ukuran](GALERI.md) |
| Memahami perubahan dan alasan desain | [Rencana implementasi](../IMPLEMENTATION_PLAN.md) |
| Memeriksa data yang disimpan server | [Alur transaksi](engineering/STATUS.md) · [Skema Prisma](../apps/web/prisma/schema.prisma) |
| Mengulang tes atau memeriksa kegagalan | [Strategi pengujian](engineering/TEST_STRATEGY.md) · [Hasil lokal](QA.md) |

## Referensi teknis

- [Arsitektur](engineering/ARCHITECTURE.md), [model data](engineering/DATA_MODEL.md) dan [hak akses](engineering/AUTHORIZATION_MATRIX.md)
- [Status pesanan](engineering/ORDER_STATE_MACHINE.md), [buku besar](engineering/ESCROW_LEDGER.md) dan [keamanan](engineering/SECURITY.md)
- [Persiapan staging](engineering/STAGING_CHECKLIST.md) dan [operasi deployment](engineering/DEPLOYMENT.md)

## Spesifikasi dan riwayat

[PRD](PRD.md), [alur bisnis](Business_Flow.md), [arsitektur awal](Architecture.md), [rancangan](Design.md) dan [sistem desain](Design_System.md) memuat sasaran produk. Beberapa integrasi masih berupa simulasi. Gunakan [status implementasi](engineering/STATUS.md) untuk memeriksa batasnya.

[Laporan proyek](archive/LAPORAN_PROYEK_NGEBEKASINYUK.md) dan [bukti audit terdahulu](engineering/EVIDENCE.md) mengikuti versi masing-masing. Baca juga [koreksi laporan](engineering/PHASE_3_6_RETRACTION.md). Angka pengujian lama tidak berlaku otomatis untuk cabang ini.
