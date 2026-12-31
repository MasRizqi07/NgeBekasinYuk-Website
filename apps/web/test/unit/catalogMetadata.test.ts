import { describe, expect, it } from "vitest";
import {
  expandConditionFilter,
  getConditionDisplay,
  getCategoryLabel,
} from "@/domain/listing/listingMetadata";

describe("metadata katalog", () => {
  it("hanya mengenali kategori dan kondisi milik katalog", () => {
    expect(getConditionDisplay("toString").score).toBe(0);
    expect(getCategoryLabel("constructor")).toBe("Gadget Lainnya");
    expect(expandConditionFilter("constructor,__proto__")).toEqual([]);
  });
  it("menyamakan kode kondisi lama dan baru tanpa duplikat", () => {
    expect(expandConditionFilter("VERY_GOOD,NORMAL_USE,LIKE_NEW,FAIR")).toEqual(
      ["VERY_GOOD", "NORMAL_USE", "LIKE_NEW", "FAIR", "MINOR_SCRATCHES"],
    );
  });
});
