"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { reviewTags } from "@/lib/reviews";
import type { Order } from "@/types";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: () => void;
  order: Order;
}

export function ReviewModal({ isOpen, onClose, onSubmitted, order }: ReviewModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rating, setRating] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen) return;
    element.showModal();
    return () => element.close();
  }, [isOpen]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !rating) return;
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          rating,
          tags: fields.getAll("tag"),
          comment: fields.get("comment"),
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.submitted) {
        setError(result.message || "Ulasan belum tersimpan. Coba lagi.");
        return;
      }
      onSubmitted();
      onClose();
    } catch {
      setError("Periksa koneksi lalu muat ulang pesanan untuk memeriksa status ulasan.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="review-title"
      onCancel={onClose}
      className="m-auto w-[min(28rem,96vw)] max-h-[90dvh] rounded-2xl p-4 sm:p-6 bg-surface-container-lowest text-on-surface backdrop:bg-black/60"
    >
      <h2 id="review-title" className="font-bold text-lg">Beri Ulasan Gadget</h2>
      <p className="text-sm text-text-secondary mb-4 wrap-anywhere">{order.listing.title}</p>
      <form onSubmit={submit} aria-busy={pending} className="space-y-4">
        <fieldset>
          <legend className="font-semibold text-sm">Nilai kondisi barang</legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(value => (
              <button
                key={value}
                type="button"
                aria-label={`${value} bintang`}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
                className="size-11 flex items-center justify-center text-brand-accent hover:bg-surface-subtle active:scale-95 rounded-lg"
              >
                <Star aria-hidden="true" className={rating >= value ? "fill-current" : ""} />
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-semibold text-sm mb-2">Kelebihan (opsional)</legend>
          <div className="flex flex-wrap gap-2">
            {reviewTags.map(tag => (
              <label key={tag} className="flex items-center gap-2 px-3 min-h-11 text-sm rounded-xl border border-outline has-checked:font-bold hover:underline">
                <input type="checkbox" name="tag" value={tag} />
                {tag}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm font-semibold" htmlFor="review-comment">Catatan untuk penjual (opsional)</label>
        <textarea id="review-comment" name="comment" maxLength={1000} rows={3} className="w-full p-3 border border-outline rounded-xl" />
        {error && <p role="alert">{error}</p>}
        <div className="flex flex-wrap gap-2 justify-end">
          <button type="button" onClick={onClose} className="min-h-11 px-3 hover:underline active:scale-95">Tutup</button>
          <button type="submit" disabled={!rating || pending} className="min-h-11 px-3 font-semibold rounded-xl bg-brand-primary text-white disabled:opacity-60 hover:underline active:scale-95">
            {pending ? "Mengirim…" : "Kirim ulasan"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default ReviewModal;
