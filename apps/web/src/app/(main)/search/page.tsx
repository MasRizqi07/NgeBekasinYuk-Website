import Link from "next/link";
import {
  listListings,
  parseListListingsQuery,
  ListingServiceError,
} from "@/domain/listing/listingService";
import { SearchResults } from "./SearchResults";

export const metadata = { title: "Katalog gadget bekas | NgeBekasinYuk" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const input = await searchParams;
  const params = new URLSearchParams();
  for (const key of [
    "q",
    "category",
    "brand",
    "city",
    "condition",
    "minPrice",
    "maxPrice",
    "sort",
    "canNego",
    "verifiedOnly",
  ]) {
    const value = input[key];
    if (typeof value === "string" && value.trim())
      params.set(key, value.trim());
  }
  params.set("limit", "12");
  let result;
  try {
    result = await listListings(parseListListingsQuery(params));
  } catch (error) {
    if (!(error instanceof ListingServiceError) || error.status !== 400)
      throw error;
    return (
      <div className="max-w-lg mx-auto p-6 space-y-3">
        <h1 className="font-bold text-xl">Filter tidak valid</h1>
        <p>
          Periksa kata kunci, kategori, dan rentang harga atau ulangi pencarian.
        </p>
        <Link
          className="inline-flex items-center min-h-11 text-brand-primary underline"
          href="/search"
        >
          Reset semua filter
        </Link>
      </div>
    );
  }
  params.delete("limit");
  const query = params.toString();
  return (
    <SearchResults
      key={query}
      query={query}
      initial={result.data}
      cursor={result.pagination.nextCursor}
    />
  );
}
