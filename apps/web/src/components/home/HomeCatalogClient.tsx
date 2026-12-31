"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Smartphone,
  Laptop,
  Headphones,
  Cpu,
  Gamepad2,
  Camera,
  Keyboard,
} from "lucide-react";
import type { ProductListing } from "@/types";
import { EscrowBanner } from "@/components/shared/EscrowBanner";
import { ListingCard } from "@/components/features/ListingCard";
import { useUserStore } from "@/stores/useUserStore";

const categories = [
  ["smartphone", "Ponsel & tablet", Smartphone],
  ["laptop", "Laptop", Laptop],
  ["audio", "Audio", Headphones],
  ["pc-gaming", "PC gaming", Cpu],
  ["console", "Konsol", Gamepad2],
  ["camera", "Kamera", Camera],
  ["accessories", "Aksesori", Keyboard],
] as const;
const tabs = [
  ["all", "Semua"],
  ["like_new", "Seperti baru"],
  ["nego", "Bisa nego"],
  ["laptop", "Laptop"],
  ["smartphone", "Ponsel & tablet"],
  ["favorite", "Favorit"],
] as const;
export function HomeCatalogClient({
  initialListings,
}: {
  initialListings: ProductListing[];
}) {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("all");
  const favorites = useUserStore((state) => state.user.favorites);
  const nego = initialListings.filter((item) => item.canNego);
  const feed = initialListings.filter((item) => {
    switch (tab) {
      case "all":
        return true;
      case "like_new":
        return item.condition === "LIKE_NEW";
      case "nego":
        return item.canNego;
      case "favorite":
        return favorites.includes(item.id);
      default:
        return item.category === tab;
    }
  });
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 flex flex-col gap-6 sm:gap-9">
      <EscrowBanner variant="hero" />
      <section>
        <div className="flex items-center justify-between gap-3 mb-2">
          <h2 className="text-lg font-extrabold">Kategori gadget</h2>
          <Link
            className="inline-flex items-center min-h-11 text-sm font-bold text-brand-primary hover:underline"
            href="/search"
          >
            Lihat semua
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-2 sm:gap-3">
          {categories.map(([slug, label, Icon]) => (
            <Link
              key={slug}
              href={`/search?category=${slug}`}
              className="flex flex-col items-center justify-center rounded-xl bg-white border border-surface-border hover:border-brand-primary gap-2 py-3 px-1 text-xs sm:text-sm font-semibold text-center"
            >
              <Icon aria-hidden className="text-brand-primary" />
              {label}
            </Link>
          ))}
        </div>
      </section>
      {nego.length > 0 && (
        <section>
          <div className="flex items-center justify-between gap-3 mb-2">
            <h2 className="text-lg font-extrabold">Harga bisa dinego</h2>
            <Link
              href="/search?canNego=true"
              className="inline-flex items-center min-h-11 text-sm font-bold text-brand-primary hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {nego.slice(0, 4).map((item) => (
              <ListingCard key={item.id} listing={item} compact />
            ))}
          </div>
        </section>
      )}
      <EscrowBanner variant="compact" />
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <h2 className="text-xl font-extrabold">Iklan terbaru</h2>
          <div className="flex flex-wrap gap-2">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className="min-h-11 rounded-xl text-sm font-semibold px-3 bg-surface-card hover:underline aria-pressed:bg-brand-primary aria-pressed:text-white aria-pressed:underline"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {!feed.length && (
          <p role="status">
            {tab === "favorite"
              ? "Belum ada iklan terbaru yang kamu simpan. Tekan ikon hati untuk menandai favorit di perangkat ini."
              : "Belum ada iklan terbaru untuk pilihan ini."}
          </p>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {feed.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
        <Link
          className="self-center inline-flex items-center min-h-11 text-sm font-bold text-brand-primary hover:underline"
          href="/search"
        >
          Buka seluruh katalog
        </Link>
      </section>
    </div>
  );
}
