import { z } from "zod";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { prisma } from "@/server/db/prisma";
import { reviewTags } from "@/lib/reviews";

const schema = z.strictObject({
  orderId: z.string().min(1).max(150),
  rating: z.number().int().min(1).max(5),
  tags: z.array(z.enum(reviewTags)).max(reviewTags.length).refine(tags => new Set(tags).size === tags.length),
  comment: z.string().trim().max(1000),
});

const error = (message: string, status: number) => Response.json({ message }, { status });

export async function POST(request: Request) {
  const user = await validateAuthoritativeSession();
  if (!user) return error("Masuk untuk menulis ulasan.", 401);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return error("Periksa penilaian dan panjang ulasan.", 400);

  try {
    return await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: parsed.data.orderId, buyerId: user.id },
        select: { id: true, sellerId: true, status: true, listing: { select: { title: true } } },
      });
      if (!order) return error("Pesanan tidak ditemukan.", 404);
      if (order.status !== "COMPLETED") return error("Selesaikan pesanan sebelum memberi ulasan.", 409);

      // The order primary key also serializes concurrent submissions from different tabs.
      const inserted = await tx.orderReview.createMany({ data: [parsed.data], skipDuplicates: true });
      if (!inserted.count) return error("Pesanan ini sudah diulas.", 409);
      await tx.notification.create({
        data: {
          userId: order.sellerId,
          type: "REVIEW",
          title: "Ulasan baru dari pembeli",
          message: `${order.listing.title} mendapat ${parsed.data.rating} dari 5 bintang. Buka tab Ulasan Pembeli di profil.`,
          linkUrl: "/profile",
        },
      });
      return Response.json({ submitted: true }, { status: 201 });
    });
  } catch {
    return error("Ulasan belum tersimpan. Coba lagi.", 500);
  }
}

export async function GET() {
  const user = await validateAuthoritativeSession();
  if (!user) return error("Masuk untuk membaca ulasan.", 401);
  const reviews = await prisma.orderReview.findMany({
    where: { order: { sellerId: user.id } },
    orderBy: [{ createdAt: "desc" }, { orderId: "desc" }],
    take: 20,
    select: {
      orderId: true, rating: true, tags: true, comment: true, createdAt: true,
      order: { select: { listing: { select: { title: true } } } },
    },
  });
  return Response.json(reviews.map(({ order, ...row }) => ({ ...row, title: order.listing.title })), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
