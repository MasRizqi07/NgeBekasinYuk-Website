"use client";
import { useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  CATEGORY_LABELS,
  LISTING_CATEGORY_SLUGS,
  getConditionDisplay,
} from "@/domain/listing/listingMetadata";

const field =
  "block w-full min-h-11 rounded-lg border border-outline bg-surface text-base px-3 mt-1";
export function FilterSheet({
  query,
  apply,
}: {
  query: string;
  apply: (params: URLSearchParams) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState(false);
  const params = new URLSearchParams(query);
  const selected = params.get("condition")?.split(",") ?? [];
  return (
    <>
      <button
        className="inline-flex gap-2 items-center min-h-11 px-4 bg-brand-primary text-white rounded-xl font-bold hover:underline"
        aria-haspopup="dialog"
        onClick={(event) => {
          // WebKit does not focus buttons on pointer activation.
          event.currentTarget.focus();
          setError(false);
          dialog.current?.querySelector("form")?.reset();
          dialog.current?.showModal();
        }}
      >
        <SlidersHorizontal aria-hidden size={18} />
        Filter
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="filter-heading"
        className="m-auto max-h-[90dvh] w-[min(94vw,30rem)] rounded-2xl bg-surface-container-lowest text-on-surface backdrop:bg-black/60"
      >
        <form
          className="space-y-4 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            const updated = new URLSearchParams(query);
            for (const key of [
              "category",
              "city",
              "brand",
              "minPrice",
              "maxPrice",
              "condition",
              "canNego",
              "verifiedOnly",
            ]) {
              const value = fields.getAll(key).join(",").trim();
              if (value) updated.set(key, value);
              else updated.delete(key);
            }
            if (
              updated.has("minPrice") &&
              updated.has("maxPrice") &&
              Number(updated.get("minPrice")) > Number(updated.get("maxPrice"))
            ) {
              setError(true);
              return;
            }
            dialog.current?.close();
            apply(updated);
          }}
        >
          <div className="flex items-center justify-between">
            <h2 id="filter-heading" className="text-xl font-extrabold">
              Filter iklan
            </h2>
            <button
              type="button"
              aria-label="Tutup filter"
              className="grid size-11 place-items-center rounded-xl hover:bg-surface-subtle"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </button>
          </div>
          <label className="block">
            Kategori
            <select
              className={field}
              name="category"
              defaultValue={params.get("category") ?? ""}
            >
              <option value="">Semua kategori</option>
              {LISTING_CATEGORY_SLUGS.map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label>
              Merek
              <input
                className={field}
                name="brand"
                maxLength={80}
                defaultValue={params.get("brand") ?? ""}
              />
            </label>
            <label>
              Kota penjual
              <input
                className={field}
                name="city"
                maxLength={80}
                defaultValue={params.get("city") ?? ""}
              />
            </label>
            <label>
              Harga minimum (Rp)
              <input
                className={field}
                type="number"
                inputMode="numeric"
                min={0}
                max={1000000000}
                name="minPrice"
                defaultValue={params.get("minPrice") ?? ""}
              />
            </label>
            <label>
              Harga maksimum (Rp)
              <input
                className={field}
                type="number"
                inputMode="numeric"
                min={0}
                max={1000000000}
                name="maxPrice"
                defaultValue={params.get("maxPrice") ?? ""}
              />
            </label>
          </div>
          {error && (
            <p role="alert" className="text-brand-danger">
              Harga minimum melebihi harga maksimum.
            </p>
          )}
          <fieldset>
            <legend className="font-bold">Kondisi</legend>
            {[
              "BRAND_NEW_SEALED",
              "LIKE_NEW",
              "VERY_GOOD",
              "FAIR",
              "MINOR_DEFECT",
            ].map((key) => (
              <label key={key} className="flex items-center min-h-11 gap-2">
                <input
                  type="checkbox"
                  name="condition"
                  value={key}
                  defaultChecked={getConditionDisplay(key).equivalentCodes.some(
                    (code) => selected.includes(code),
                  )}
                />
                {
                  {
                    BRAND_NEW_SEALED: "Baru",
                    LIKE_NEW: "Seperti baru",
                    VERY_GOOD: "Mulus atau pemakaian wajar",
                    FAIR: "Layak atau lecet",
                    MINOR_DEFECT: "Minus ringan",
                  }[key]
                }
              </label>
            ))}
          </fieldset>
          <div className="border-t border-surface-border">
            {["canNego", "verifiedOnly"].map((key) => (
              <label key={key} className="flex items-center min-h-11 gap-2">
                <input
                  name={key}
                  type="checkbox"
                  value="true"
                  defaultChecked={["true", "1"].includes(params.get(key) ?? "")}
                />
                {key === "canNego" ? "Bisa nego" : "Penjual terverifikasi"}
              </label>
            ))}
          </div>
          <button
            type="submit"
            className="w-full min-h-11 bg-brand-primary text-white rounded-xl font-bold hover:underline"
          >
            Terapkan filter
          </button>
        </form>
      </dialog>
    </>
  );
}
