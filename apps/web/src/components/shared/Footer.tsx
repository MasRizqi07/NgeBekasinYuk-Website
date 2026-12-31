import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { CATEGORY_LABELS, LISTING_CATEGORY_SLUGS } from "@/domain/listing/listingMetadata";

const footerLink = "inline-flex min-h-11 items-center text-sm text-text-secondary hover:underline hover:text-brand-primary active:underline";

export function Footer() {
  return (
    <footer className="bg-white border-t border-surface-border mt-auto">
      <div className="max-w-7xl mx-auto grid gap-5 sm:grid-cols-2 lg:grid-cols-[2fr_3fr_1fr] px-4 sm:px-6 py-6 sm:py-10">
        <div className="max-w-sm space-y-2">
          <p className="font-extrabold text-lg tracking-tight text-on-surface">
            NgeBekasin<span className="text-brand-primary">Yuk</span>
          </p>
          <p className="text-sm text-text-secondary leading-relaxed">
            Sebelum menyelesaikan pesanan, cocokkan nomor seri dan kelengkapan dengan iklan. Uji fungsi perangkat selama masa inspeksi.
          </p>
          <Link href="/help/escrow" className="inline-flex gap-2 items-center min-h-11 text-sm font-bold text-brand-primary hover:underline active:underline">
            <ShieldCheck aria-hidden="true" className="size-5" />
            Panduan rekening bersama
          </Link>
        </div>
        <nav aria-label="Kategori gadget" className="hidden sm:block">
          <h2 className="font-bold text-base text-on-surface">Kategori gadget</h2>
          <ul className="lg:columns-2">
            {LISTING_CATEGORY_SLUGS.map((slug) => (
              <li key={slug} className="break-inside-avoid">
                <Link href={`/search?category=${slug}`} prefetch={false} className={footerLink}>{CATEGORY_LABELS[slug]}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Jual beli" className="hidden sm:block">
          <h2 className="font-bold text-base text-on-surface">Jual beli</h2>
          <ul>
            <li><Link href="/sell" className={footerLink}>Pasang iklan</Link></li>
            <li><Link href="/my-listings" className={footerLink}>Kelola iklan</Link></li>
            <li><Link href="/orders" className={footerLink}>Lacak pesanan</Link></li>
            <li><Link href="/wallet" className={footerLink}>Cek saldo</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
