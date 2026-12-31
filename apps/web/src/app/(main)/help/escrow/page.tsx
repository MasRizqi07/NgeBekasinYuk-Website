import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata = { title: "Panduan rekber | NgeBekasinYuk" };

const questions = [
  [
    "Kapan masa pemeriksaan dimulai?",
    "Kamu punya 48 jam setelah paket tercatat tiba. Periksa batas waktu di detail pesanan. Cek kondisi fisik, fungsi, nomor seri, serta kelengkapan yang tercantum di iklan.",
  ],
  [
    "Apa yang harus saya lakukan jika barang berbeda?",
    "Buka detail pesanan dan ajukan komplain sebelum mengonfirmasi penerimaan. Tulis perbedaannya secara spesifik. Simpan rekaman unboxing di perangkatmu. Mediasi di aplikasi saat ini menerima keterangan tertulis.",
  ],
  [
    "Apakah komplain otomatis mengembalikan dana?",
    "Tidak. Dana tetap tertahan selama sengketa. Setelah meninjau keterangan kedua pihak, admin dapat mengembalikan dana kepada pembeli atau meneruskannya kepada penjual.",
  ],
  [
    "Berapa yang harus saya bayar?",
    "Periksa harga barang, ongkos kirim dan biaya rekber di checkout. Di mode uji, gunakan tombol simulasi dan jangan melakukan transfer bank.",
  ],
];

export default function EscrowEducationPage() {
  return (
    <div className="max-w-2xl w-full mx-auto px-4 py-8 space-y-6">
      <Link
        href="/"
        className="inline-flex items-center min-h-11 font-semibold text-primary"
      >
        Kembali ke beranda
      </Link>
      <section className="p-6 sm:p-8 rounded-2xl bg-brand-primary text-white space-y-4">
        <ShieldCheck size={36} aria-hidden="true" />
        <h1 className="font-bold text-3xl tracking-tight text-balance">
          Periksa gadget sebelum melepas dana
        </h1>
        <p>
          Rekening bersama menahan pembayaran selama pengiriman dan pemeriksaan.
          Setelah kamu mengonfirmasi barang sesuai, penjual menerima saldo hasil
          penjualan.
        </p>
      </section>
      <h2 className="text-xl font-bold">Pembayaran dan pemeriksaan</h2>
      <div className="divide-y divide-surface-border bg-surface-card px-5 rounded-2xl">
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary className="py-4 font-semibold hover:underline">
              {q}
            </summary>
            <p className="pb-5 text-text-secondary leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
      <Link
        className="inline-flex items-center min-h-11 px-5 bg-brand-primary text-white font-semibold rounded-xl"
        href="/orders"
      >
        Lihat pesanan saya
      </Link>
    </div>
  );
}
