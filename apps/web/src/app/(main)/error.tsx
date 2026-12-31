"use client";

import Link from "next/link";

export default function MainError({ retry }: { retry: () => void }) {
  return (
    <section className="mx-auto max-w-lg px-5 py-12 space-y-4">
      <h1 className="text-xl font-bold">Halaman gagal dimuat</h1>
      <p role="alert">
        Periksa koneksi dan coba lagi. Jika baru membuat pesanan, lihat
        statusnya sebelum memesan ulang.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          onClick={retry}
          className="min-h-11 rounded-xl bg-brand-primary px-4 font-bold text-white hover:underline"
        >
          Coba lagi
        </button>
        <Link
          href="/orders"
          className="inline-flex min-h-11 items-center font-bold text-brand-primary hover:underline"
        >
          Lihat pesanan
        </Link>
      </div>
    </section>
  );
}
