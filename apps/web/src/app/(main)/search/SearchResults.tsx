"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import type { ProductListing } from "@/types";
import { ListingCard } from "@/components/features/ListingCard";
import { FilterSheet } from "@/components/features/FilterSheet";
import {
  getCategoryLabel,
  getConditionDisplay,
} from "@/domain/listing/listingMetadata";

function describe(key: string, value: string) {
  switch (key) {
    case "category":
      return getCategoryLabel(value);
    case "condition":
      return value
        .split(",")
        .map((code) => getConditionDisplay(code).label)
        .join(", ");
    case "minPrice":
      return "Mulai Rp" + Number(value).toLocaleString("id-ID");
    case "maxPrice":
      return "Hingga Rp" + Number(value).toLocaleString("id-ID");
    case "canNego":
      return ["1", "true"].includes(value) ? "Bisa nego" : "Harga pas";
    case "verifiedOnly":
      return "Penjual terverifikasi";
    default:
      return value;
  }
}

const control =
  "min-h-11 rounded-xl font-semibold px-3 hover:underline bg-surface-subtle aria-pressed:bg-brand-primary aria-pressed:text-white";
export function SearchResults({
  query,
  initial,
  cursor,
}: {
  query: string;
  initial: ProductListing[];
  cursor: string | null;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [next, setNext] = useState(cursor);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const params = new URLSearchParams(query);
  const q = params.get("q");
  const active = [...params.entries()].filter(
    ([key]) => !["sort", "q"].includes(key),
  );
  function apply(updated: URLSearchParams) {
    start(() =>
      router.push(updated.size ? "/search?" + updated.toString() : "/search", {
        scroll: false,
      }),
    );
  }
  function change(key: string, value?: string) {
    const updated = new URLSearchParams(query);
    if (value) updated.set(key, value);
    else updated.delete(key);
    apply(updated);
  }
  async function more() {
    if (!next || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setState("loading");
    const search = new URLSearchParams(query);
    search.set("cursor", next);
    search.set("limit", "12");
    try {
      const response = await fetch("/api/listings?" + search.toString(), {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Listing request failed");
      const result = await response.json();
      if (!Array.isArray(result.data) || !result.pagination)
        throw new Error("Invalid listing response");
      const merged = new Map(items.map((item) => [item.id, item]));
      for (const item of result.data) merged.set(item.id, item);
      setItems([...merged.values()]);
      setNext(result.pagination.nextCursor ?? null);
      setState("idle");
    } catch {
      if (!controller.signal.aborted) setState("error");
    } finally {
      request.current = null;
    }
  }
  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
      <div className="bg-white p-4 rounded-2xl border border-surface-border flex flex-col gap-3">
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <h1 className="font-extrabold text-xl wrap-anywhere">
            {q ? `Hasil pencarian “${q}”` : "Katalog gadget bekas"}
          </h1>
          <p role="status" className="text-sm text-text-secondary">
            {pending
              ? "Memperbarui hasil…"
              : items.length + " iklan ditampilkan"}
          </p>
        </div>
        {active.length > 0 && (
          <div className="flex flex-wrap gap-2 text-sm">
            {active.map(([key, value]) => (
              <button
                key={key}
                onClick={() => change(key)}
                aria-label={"Hapus filter " + describe(key, value)}
                className={control + " flex items-center gap-2 wrap-anywhere"}
              >
                {describe(key, value)} <X size={16} aria-hidden />
              </button>
            ))}
            <button
              className="min-h-11 text-brand-primary font-bold hover:underline"
              onClick={() => apply(new URLSearchParams(q ? { q } : {}))}
            >
              Reset filter
            </button>
          </div>
        )}
      </div>
      <div className="bg-white flex flex-wrap gap-2 text-sm items-center rounded-2xl p-3 border border-surface-border lg:sticky lg:top-20 z-10">
        <FilterSheet query={query} apply={apply} />
        <label className="flex items-center gap-2 flex-wrap">
          Urutan
          <select
            className={control}
            value={params.get("sort") ?? "newest"}
            onChange={(event) => change("sort", event.target.value)}
          >
            <option value="newest">Terbaru</option>
            <option value="popular">Paling dilihat</option>
            <option value="price_asc">Harga terendah</option>
            <option value="price_desc">Harga tertinggi</option>
          </select>
        </label>
        {(["canNego", "verifiedOnly"] as const).map((key) => {
          const on = ["1", "true"].includes(params.get(key) ?? "");
          return (
            <button
              key={key}
              className={control}
              aria-pressed={on}
              onClick={() => change(key, on ? undefined : "true")}
            >
              {key === "canNego" ? "Bisa nego" : "Penjual terverifikasi"}
            </button>
          );
        })}
      </div>
      {!items.length ? (
        <div className="py-12 px-5 bg-white rounded-2xl text-center">
          <h2 className="font-bold text-lg">Belum ada iklan yang cocok</h2>
          <p>Ubah kata kunci atau kurangi filter pencarian.</p>
          <button
            onClick={() => apply(new URLSearchParams())}
            className="min-h-11 font-bold text-brand-primary hover:underline"
          >
            Reset pencarian
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((item, index) => (
            <ListingCard key={item.id} listing={item} priority={index < 2} />
          ))}
        </div>
      )}
      {state === "error" && (
        <p role="alert" className="text-center">
          Iklan berikutnya gagal dimuat. Periksa koneksi dan coba lagi.
        </p>
      )}
      {next && (
        <button
          className={control + " self-center"}
          disabled={state === "loading" || pending}
          onClick={more}
        >
          {state === "loading"
            ? "Memuat iklan…"
            : state === "error"
              ? "Coba lagi"
              : "Muat lebih banyak"}
        </button>
      )}
    </div>
  );
}
