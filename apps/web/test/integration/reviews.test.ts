import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prisma } from "@/server/db/prisma";
import { GET, POST } from "@/app/api/reviews/route";
import { mapOrderToDto, orderSelectFields } from "@/domain/order/orderDto";

let viewer: string | null = null;
vi.mock("@/lib/auth/authoritativeSession", () => ({
  validateAuthoritativeSession: async () => viewer ? { id: viewer } : null,
}));

const id = randomUUID();
const buyerId = `buyer-${id}`;
const sellerId = `seller-${id}`;
const review = { orderId: id, rating: 4, tags: ["Kemasan rapi"], comment: "  Baterai sesuai deskripsi.  " };

function submit(data: unknown = review) {
  return POST(new Request("http://localhost/api/reviews", {
    method: "POST",
    body: JSON.stringify(data),
  }));
}

describe("Order reviews", () => {
  beforeAll(async () => {
    await prisma.user.createMany({
      data: [buyerId, sellerId].map(userId => ({
        id: userId, name: "Review test", email: userId + "@example.test", hashedPassword: "disabled",
        role: userId === sellerId ? "SELLER" : "BUYER",
      })),
    });
    await prisma.productListing.create({
      data: {
        id, slug: id, sellerId, title: "Review fixture", description: "Review fixture", price: 100000,
        category: "audio", categoryLabel: "Audio", brand: "Test", model: "Test", condition: "LIKE_NEW", status: "SOLD",
      },
    });
    await prisma.order.create({
      data: {
        id, orderNumber: id, sellerId, buyerId, listingId: id, status: "INSPECTING",
        itemPrice: 100000, shippingFee: 10000, totalAmount: 110000, shippingAddress: "Test",
      },
    });
  });

  afterAll(async () => {
    await prisma.order.deleteMany({ where: { id } });
    await prisma.productListing.deleteMany({ where: { id } });
    await prisma.user.deleteMany({ where: { id: { in: [buyerId, sellerId] } } });
  });

  it("rejects unauthenticated access, extra fields, invalid ratings, tags and length", async () => {
    viewer = null;
    expect((await GET()).status).toBe(401);
    expect((await submit()).status).toBe(401);
    viewer = buyerId;
    for (const invalid of [{ sellerId }, { rating: 6 }, { rating: 0 }, { tags: ["unknown"] }, { comment: "x".repeat(1001) }]) {
      expect((await submit({ ...review, ...invalid })).status).toBe(400);
    }
  });

  it("only accepts the buyer of a completed order, with one notification despite concurrent requests", async () => {
    viewer = sellerId;
    expect((await submit()).status).toBe(404);
    viewer = buyerId;
    expect((await submit()).status).toBe(409);
    await prisma.order.update({ where: { id }, data: { status: "COMPLETED" } });
    const responses = await Promise.all([submit(), submit()]);
    expect(responses.map(res => res.status).sort()).toEqual([201, 409]);
    expect(await prisma.notification.count({ where: { userId: sellerId, type: "REVIEW" } })).toBe(1);
    const order = await prisma.order.findUniqueOrThrow({ where: { id }, select: orderSelectFields });
    expect(mapOrderToDto(order).reviewGiven).toBe(true);
    expect(await (await GET()).json()).toEqual([]);
    viewer = sellerId;
    const rows = await (await GET()).json();
    expect(rows).toEqual([{ orderId: id, rating: 4, comment: review.comment.trim(), tags: review.tags,
      title: "Review fixture", createdAt: expect.any(String) }]);
  });
});
