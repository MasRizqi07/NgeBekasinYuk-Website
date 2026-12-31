export const reviewTags = [
  "Sesuai deskripsi",
  "Kemasan rapi",
  "Penjual responsif",
  "Fungsi normal",
  "Baterai awet",
  "Pengiriman cepat",
] as const;

export interface SellerReview {
  orderId: string;
  title: string;
  rating: number;
  tags: string[];
  comment: string;
  createdAt: string;
}
