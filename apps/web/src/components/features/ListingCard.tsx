"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Heart, MapPin, ShieldCheck, Star } from "lucide-react";
import type { ProductListing } from "@/types";
import { formatRupiah } from "@/lib/utils";
import { useUserStore } from "@/stores/useUserStore";

interface ListingCardProps {
  listing: ProductListing;
  priority?: boolean;
  compact?: boolean;
}

export function ListingCard({
  listing,
  priority = false,
  compact = false,
}: ListingCardProps) {
  const favorite = useUserStore((state) =>
    state.user.favorites.includes(listing.id),
  );
  const toggle = useUserStore((state) => state.toggleFavorite);
  const [failed, setFailed] = useState<string>();
  const image = listing.images[0];
  return (
    <article className="group relative rounded-2xl border border-surface-border bg-white min-w-0 hover:border-brand-primary">
      <Link
        href={`/product/${listing.slug}`}
        aria-label={listing.title}
        className="flex h-full flex-col rounded-2xl"
      >
        <div
          className={`relative overflow-hidden rounded-t-2xl bg-surface-subtle ${compact ? "aspect-16/10" : "aspect-square"}`}
        >
          {image && failed !== image ? (
            <Image
              src={image}
              fill
              alt={listing.title}
              unoptimized={image.startsWith("/api/")}
              onError={() => setFailed(image)}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              className="object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105"
            />
          ) : (
            <span className="absolute inset-x-2 top-1/2 text-center text-xs text-text-secondary">
              Foto tidak tersedia
            </span>
          )}
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-brand-secondary px-2 py-1 text-white text-xs font-bold">
            <ShieldCheck aria-hidden size={14} /> Rekber
          </span>
          <span className="absolute bottom-2 left-2 right-2 w-fit max-w-[92%] rounded-md bg-black/80 text-white px-2 py-1 text-xs">
            {listing.conditionLabel}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-3 sm:p-4 gap-2 wrap-anywhere">
          <p className="text-sm font-bold group-hover:text-brand-primary line-clamp-2">
            {listing.title}
          </p>
          {!compact && (
            <p className="text-xs text-text-secondary">
              {listing.brand} · {listing.model}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1 justify-between mt-auto pt-2 border-t border-surface-border">
            <strong className="tabular-nums text-sm sm:text-base">
              {formatRupiah(listing.price)}
            </strong>
            {listing.canNego && (
              <span className="text-xs text-brand-secondary font-bold">
                Bisa nego
              </span>
            )}
          </div>
          {!compact && (
            <div className="flex flex-wrap gap-1 items-center justify-between text-xs text-text-secondary">
              <span className="inline-flex gap-1 items-center">
                <MapPin aria-hidden size={14} className="shrink-0" />
                {listing.city}
              </span>
              {listing.seller.rating > 0 && (
                <span className="inline-flex gap-1 items-center">
                  <Star aria-hidden size={14} /> {listing.seller.rating}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
      <button
        type="button"
        aria-pressed={favorite}
        aria-label={`Favorit: ${listing.title}`}
        onClick={() => toggle(listing.id)}
        className="absolute right-1 top-1 size-11 rounded-full bg-white grid place-items-center hover:text-brand-danger"
      >
        <Heart
          aria-hidden
          size={19}
          className={
            favorite ? "text-brand-danger fill-current" : "text-on-surface"
          }
        />
      </button>
    </article>
  );
}

export default ListingCard;
