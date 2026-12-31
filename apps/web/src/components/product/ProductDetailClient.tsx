"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ShieldCheck,
  CheckCircle2,
  Star,
  Clock,
  Eye,
  MessageSquare,
  ShoppingBag,
  Lock,
  ChevronLeft,
  Share2,
  Heart,
  Tag,
  AlertTriangle,
} from "lucide-react";
import type { ListingPublicDto } from "@/domain/listing/listingDto";
import { useCartStore } from "@/stores/useCartStore";
import { useUserStore } from "@/stores/useUserStore";
import { formatRupiah, copyTextToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

interface ProductDetailClientProps {
  listing: ListingPublicDto;
}

export function ProductDetailClient({ listing }: ProductDetailClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const { addItem } = useCartStore();
  const { user, toggleFavorite } = useUserStore();

  const isFavorite = user.favorites.includes(listing.id);
  const images = listing.images;
  const isAvailable = listing.status === "ACTIVE";

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [negoModalOpen, setNegoModalOpen] = useState(false);
  const [negoPrice, setNegoPrice] = useState(Math.round(listing.price * 0.9));
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => res.json().catch(() => null))
      .then(
        (
          json: {
            authenticated?: boolean;
            user?: { id?: string } | null;
          } | null,
        ) => {
          if (active && json?.authenticated && json.user?.id) {
            setSessionUserId(json.user.id);
          }
        },
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const isOwnListing = Boolean(
    sessionUserId && sessionUserId === listing.sellerId,
  );

  const openOrCreateConversation = async (): Promise<string | null> => {
    setIsChatLoading(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing.id }),
      });

      if (res.status === 401) {
        showToast("Silakan login terlebih dahulu untuk memulai chat.", "info");
        router.push(
          `/login?next=${encodeURIComponent(`/product/${listing.slug}`)}`,
        );
        return null;
      }

      const json = (await res.json().catch(() => null)) as {
        id?: string;
        detail?: string;
        message?: string;
      } | null;

      if (!res.ok || !json?.id) {
        showToast(
          json?.detail || json?.message || "Tidak dapat membuka obrolan.",
          "error",
        );
        return null;
      }

      return json.id;
    } catch {
      showToast("Gagal menghubungi server obrolan.", "error");
      return null;
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleOpenChat = async () => {
    if (isChatLoading) return;
    const convoId = await openOrCreateConversation();
    if (convoId) {
      router.push(`/chat/${convoId}`);
    }
  };

  const handleBuyNow = () => {
    if (!isAvailable) {
      showToast("Maaf, unit ini sudah tidak tersedia untuk dibeli.", "error");
      return;
    }
    addItem(listing.id);
    router.push(`/checkout?listingId=${encodeURIComponent(listing.id)}`);
  };

  const handleNegoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isChatLoading) return;
    const convoId = await openOrCreateConversation();
    if (!convoId) return;

    setIsChatLoading(true);
    try {
      const res = await fetch(`/api/conversations/${convoId}/offers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.trunc(negoPrice) }),
      });

      const json = (await res.json().catch(() => null)) as {
        detail?: string;
        message?: string;
      } | null;

      if (!res.ok) {
        showToast(
          json?.detail || json?.message || "Gagal mengajukan penawaran harga.",
          "error",
        );
        return;
      }

      setNegoModalOpen(false);
      showToast(
        `Tawaran ${formatRupiah(negoPrice)} berhasil dikirim ke penjual!`,
        "success",
      );
      router.push(`/chat/${convoId}`);
    } catch {
      showToast("Koneksi terputus saat mengirim penawaran.", "error");
    } finally {
      setIsChatLoading(false);
    }
  };

  const activeImage = images[activePhotoIdx] || images[0];

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-8 flex flex-col gap-6 pb-28 wrap-anywhere">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-on-surface"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={async () => {
              const copied = await copyTextToClipboard(window.location.href);
              showToast(
                copied
                  ? "Tautan produk disalin."
                  : "Salin alamat dari browser untuk berbagi.",
                copied ? "info" : "error",
              );
            }}
            className="size-11 rounded-xl border border-surface-border bg-white flex items-center justify-center text-text-muted hover:text-on-surface hover:bg-surface-subtle"
            title="Bagikan"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleFavorite(listing.id)}
            aria-pressed={isFavorite}
            className="size-11 rounded-xl border border-surface-border bg-white flex items-center justify-center text-text-muted hover:text-brand-danger hover:bg-surface-subtle"
            title="Simpan Favorit"
          >
            <Heart
              className={`w-4 h-4 ${
                isFavorite ? "fill-brand-danger text-brand-danger" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {!isAvailable && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 flex items-center gap-3 text-xs sm:text-sm font-semibold">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
          <span>
            Status iklan: <strong>{listing.status}</strong>. Unit ini tidak
            sedang tersedia untuk checkout baru.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column: Photo Gallery */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-surface-subtle border border-surface-border shadow-sm">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={listing.title}
                fill
                unoptimized={activeImage.startsWith("/api/")}
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="eager"
                fetchPriority="high"
                className="object-cover"
              />
            ) : (
              <p className="grid h-full place-items-center">
                Foto belum tersedia
              </p>
            )}
            <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-xs text-white text-xs font-bold px-3 py-1 rounded-full shadow-xs">
              {listing.conditionLabel}
            </div>

            {listing.diagnosticPassed && (
              <div className="absolute top-3 right-3 bg-brand-secondary text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{listing.diagnosticTool || "Lolos Uji Diagnosa"}</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhotoIdx(idx)}
                  aria-pressed={activePhotoIdx === idx}
                  aria-label={`Tampilkan foto ${idx + 1}`}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    activePhotoIdx === idx
                      ? "border-brand-primary ring-2 ring-brand-primary/20 scale-105"
                      : "border-surface-border opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    unoptimized={img.startsWith("/api/")}
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Details & Specs */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex flex-wrap items-baseline gap-1">
                <span className="font-extrabold text-2xl sm:text-3xl text-brand-primary tabular-nums">
                  {formatRupiah(listing.price)}
                </span>
                {listing.originalPrice && (
                  <span className="text-xs text-text-muted line-through tabular-nums ml-1">
                    {formatRupiah(listing.originalPrice)}
                  </span>
                )}
              </div>

              {listing.canNego && isAvailable && !isOwnListing && (
                <button
                  onClick={() => setNegoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 bg-[#FFF4E0] hover:bg-[#FFE8BF] text-[#813E00] font-bold text-xs px-3 py-1.5 rounded-full transition-colors active:scale-95"
                >
                  <Tag className="w-3.5 h-3.5 text-brand-accent" />
                  <span>Bisa Nego Santai</span>
                </button>
              )}
            </div>

            <h1 className="font-bold text-lg sm:text-xl text-on-surface leading-snug">
              {listing.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted pt-1 border-t border-surface-border">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Diposting{" "}
                {new Date(listing.createdAt).toLocaleDateString("id-ID")}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {listing.viewsCount} tayangan
              </span>
              <span className="flex items-center gap-1 text-brand-secondary font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Rekening bersama
              </span>
            </div>
          </div>

          <div className="bg-surface-card p-5 rounded-2xl border border-brand-primary/20 shadow-xs flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center shrink-0 shadow-sm">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-bold text-sm text-on-surface">
                    Cara kerja rekber
                  </h2>
                </div>
                <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                  Periksa kondisi dan fungsi barang dalam{" "}
                  <strong>48 jam</strong> sejak paket tiba. Jika tidak sesuai,
                  ajukan komplain sebelum menyelesaikan pesanan.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-xl border border-surface-border text-center text-xs">
              <div>
                <div className="w-5 h-5 rounded-full bg-brand-primary text-white mx-auto flex items-center justify-center text-[11px] font-bold mb-1">
                  1
                </div>
                <span className="font-bold text-on-surface text-[11px]">
                  Bayar Escrow
                </span>
                <p className="text-[10px] text-text-muted mt-0.5">
                  Dana diamankan sistem
                </p>
              </div>

              <div>
                <div className="w-5 h-5 rounded-full bg-brand-secondary text-white mx-auto flex items-center justify-center text-[11px] font-bold mb-1">
                  2
                </div>
                <span className="font-bold text-brand-secondary text-[11px]">
                  Uji 48 Jam
                </span>
                <p className="text-[10px] text-text-muted mt-0.5">
                  Tes fungsi sepuasnya
                </p>
              </div>

              <div>
                <div className="w-5 h-5 rounded-full bg-brand-accent text-white mx-auto flex items-center justify-center text-[11px] font-bold mb-1">
                  3
                </div>
                <span className="font-bold text-on-surface text-[11px]">
                  Puas? Selesai
                </span>
                <p className="text-[10px] text-text-muted mt-0.5">
                  Dana diteruskan ke seller
                </p>
              </div>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs flex flex-col gap-3">
            <h3 className="font-bold text-sm text-on-surface">
              Spesifikasi & Kondisi Detail
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(listing.specifications).map(([key, val]) => (
                <div
                  key={key}
                  className="bg-surface-subtle p-2.5 rounded-xl flex flex-col"
                >
                  <span className="text-[11px] text-text-muted">{key}</span>
                  <span className="font-bold text-on-surface mt-0.5">
                    {val}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-surface-border">
              <span className="text-xs font-bold text-on-surface block mb-2">
                Kelengkapan Bawaan:
              </span>
              <div className="flex flex-wrap gap-2">
                {!listing.completeness.length && (
                  <p className="text-sm text-text-secondary">
                    Cek catatan penjual atau tanyakan lewat chat.
                  </p>
                )}
                {listing.completeness.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 bg-surface-subtle text-text-secondary text-xs font-medium px-2.5 py-1 rounded-lg"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-secondary" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-surface-border">
              <span className="text-xs font-bold text-on-surface block mb-1.5">
                Catatan Penjual:
              </span>
              <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>
          </div>

          {/* Seller Card */}
          <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-subtle shrink-0">
                <Image
                  src={listing.seller.avatar}
                  alt={listing.seller.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-sm text-on-surface truncate">
                    {listing.seller.name}
                  </h4>
                  {listing.seller.verifiedKYC && (
                    <span className="bg-brand-secondary-light text-brand-secondary text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      KYC
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted mt-0.5">
                  {listing.seller.rating > 0 && (
                    <span className="flex items-center gap-0.5 font-bold">
                      <Star className="w-3.5 h-3.5 fill-brand-warning text-brand-warning" />
                      {listing.seller.rating}
                    </span>
                  )}
                  <span>{listing.seller.location}</span>
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isOwnListing || isChatLoading}
              onClick={handleOpenChat}
              className="shrink-0 gap-1 font-semibold"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{isOwnListing ? "Iklan Anda" : "Chat"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Dock */}
      <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] sm:bottom-0 inset-x-0 z-40 bg-white border-t border-surface-border p-2 sm:py-4 shadow-lg">
        <div className="max-w-7xl mx-auto sm:px-6 flex items-center justify-between gap-3">
          <div className="hidden lg:flex flex-col">
            <span className="text-xs text-text-muted">Total Harga Unit</span>
            <span className="font-black text-xl text-brand-primary tabular-nums">
              {formatRupiah(listing.price)}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto max-sm:[&_button]:px-1 max-sm:[&_button]:text-xs max-sm:[&_button]:h-auto max-sm:[&_button]:min-h-12 max-sm:[&_svg]:hidden">
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={isOwnListing || isChatLoading}
              onClick={handleOpenChat}
              className="flex-1 sm:flex-none gap-1.5 font-bold"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{isOwnListing ? "Iklan Anda" : "Chat"}</span>
            </Button>

            {listing.canNego && isAvailable && !isOwnListing && (
              <Button
                variant="secondary"
                size="md"
                disabled={isChatLoading}
                className="flex-1 sm:flex-none gap-1.5 font-bold"
                onClick={() => setNegoModalOpen(true)}
              >
                <Tag className="w-4 h-4" />
                <span>Tawar Harga</span>
              </Button>
            )}

            <Button
              variant="primary"
              size="md"
              disabled={!isAvailable || isOwnListing}
              className="flex-1 sm:flex-none gap-1.5 font-bold shadow-lg disabled:opacity-60"
              onClick={handleBuyNow}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {isOwnListing
                  ? "Iklan Milik Anda"
                  : isAvailable
                    ? "Beli Sekarang (Escrow)"
                    : `Tidak Tersedia (${listing.status})`}
              </span>
            </Button>
          </div>
        </div>
      </div>

      {/* Tawar Harga Modal */}
      <Modal
        isOpen={negoModalOpen}
        onClose={() => setNegoModalOpen(false)}
        title="Ajukan penawaran harga"
        description="Penjual dapat menerima, menolak, atau mengajukan harga lain di chat."
      >
        <form onSubmit={handleNegoSubmit} className="flex flex-col gap-4">
          <div className="p-3 bg-surface-subtle rounded-xl flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white shrink-0">
              {images[0] && (
                <Image
                  src={images[0]}
                  alt={listing.title}
                  fill
                  unoptimized={images[0].startsWith("/api/")}
                  sizes="48px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-xs text-on-surface truncate">
                {listing.title}
              </h4>
              <span className="text-xs text-text-muted">
                Harga Listing:{" "}
                <strong className="text-on-surface">
                  {formatRupiah(listing.price)}
                </strong>
              </span>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-on-surface block mb-1">
              Harga Tawaran Kamu (Rp):
            </label>
            <input
              type="number"
              value={negoPrice}
              onChange={(e) => setNegoPrice(Number(e.target.value))}
              min={10000}
              max={listing.price}
              className="w-full h-11 px-3 bg-surface-subtle rounded-xl text-base font-mono font-bold text-on-surface outline-none border border-transparent focus:border-brand-primary focus:bg-white"
              required
            />
          </div>

          <div className="flex items-center gap-2">
            {[0.95, 0.9, 0.85].map((rate) => {
              const val = Math.round(listing.price * rate);
              return (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setNegoPrice(val)}
                  className="flex-1 py-1.5 rounded-lg bg-surface-subtle text-xs font-semibold text-text-secondary hover:bg-outline-variant transition-colors"
                >
                  -{(100 - rate * 100).toFixed(0)}% ({formatRupiah(val)})
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNegoModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Kirim Penawaran ke Chat
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
