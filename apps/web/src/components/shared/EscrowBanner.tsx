import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function EscrowBanner({ variant }: { variant: "hero" | "compact" }) {
  if (variant === "compact") {
    return (
      <aside className="flex flex-wrap gap-x-5 gap-y-1 items-center rounded-2xl border border-surface-border bg-white px-5 py-3">
        <div className="flex flex-1 items-center gap-3 basis-72">
          <ShieldCheck
            aria-hidden
            className="text-brand-secondary size-7 shrink-0"
          />
          <p className="text-sm leading-relaxed">
            <strong>Saat paket tiba, rekam proses unboxing.</strong> Simpan
            rekaman untuk bukti jika kondisi barang berbeda dari iklan.
          </p>
        </div>
        <Link
          className="inline-flex items-center min-h-11 text-brand-primary font-semibold hover:underline"
          href="/help/escrow"
        >
          Panduan rekber
        </Link>
      </aside>
    );
  }
  return (
    <div className="grid sm:grid-cols-[1.4fr_1fr] rounded-2xl bg-brand-primary text-white">
      <div className="flex flex-col justify-center gap-3 p-5 sm:p-8 lg:px-12 lg:py-10">
        <h1 className="text-balance text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
          Jual beli gadget bekas dengan rekening bersama
        </h1>
        <p className="max-w-lg leading-relaxed">
          Begitu paket tiba, kamu punya 48 jam untuk memeriksa kondisi barang
          sebelum menyetujui pembayaran ke penjual.
        </p>
        <Link
          href="/help/escrow"
          className="min-h-11 inline-flex items-center self-start rounded-xl px-4 mt-1 bg-surface-container-lowest text-brand-primary font-bold text-sm hover:underline"
        >
          Cara kerja rekber
        </Link>
      </div>
      <div className="relative min-h-36 sm:min-h-60">
        <Image
          src="/assets/products/ipad-mini-unboxing.png"
          alt="Tablet dan kelengkapan saat membuka paket"
          fill
          sizes="(max-width: 639px) 100vw, 44vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover rounded-b-2xl sm:rounded-bl-none sm:rounded-r-2xl"
        />
      </div>
    </div>
  );
}
