import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { formatRupiah } from "@/lib/utils";

export const metadata = { title: "Operasional | NgeBekasinYuk" };

export default async function AdminDashboardPage() {
  const session = await validateAuthoritativeSession();
  if (session?.role !== "ADMIN") redirect("/");
  const [held, frozen, open, pending, orders] = await prisma.$transaction(
    [
      prisma.escrowAccount.aggregate({
        where: { status: { in: ["HELD", "FUNDED"] } },
        _sum: { amount: true },
      }),
      prisma.escrowAccount.aggregate({
        where: { status: "FROZEN_DISPUTE" },
        _sum: { amount: true },
      }),
      prisma.dispute.count({
        where: {
          decidedAt: null,
          status: { notIn: ["CLOSED", "RESOLVED_BUYER", "RESOLVED_SELLER"] },
        },
      }),
      prisma.kycVerification.count({ where: { status: "PENDING" } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          status: true,
          listing: { select: { title: true } },
        },
      }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return (
    <div className="space-y-6">
      <h1 className="font-black text-2xl">Platform Operations Overview</h1>
      <dl className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          [
            "Dana dalam escrow di luar sengketa",
            formatRupiah(held._sum.amount ?? 0),
          ],
          ["Dana dalam sengketa", formatRupiah(frozen._sum.amount ?? 0)],
          ["Sengketa aktif", String(open)],
          ["Menunggu verifikasi", String(pending)],
        ].map(([name, value]) => (
          <div
            key={name}
            className="bg-surface-container-lowest p-4 rounded-2xl"
          >
            <dt className="text-sm text-on-surface-variant">{name}</dt>
            <dd className="text-xl mt-2 font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        href="/admin/disputes"
        className="inline-flex items-center px-4 min-h-11 font-bold bg-primary text-on-primary rounded-xl hover:underline"
      >
        Buka antrean mediasi
      </Link>
      <h2 className="font-bold text-lg">Pesanan terbaru</h2>
      {!orders.length && <p>Belum ada pesanan.</p>}
      <ul className="bg-surface-container-lowest divide-y divide-outline-variant rounded-2xl">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/orders/${order.id}`}
              className="grid md:grid-cols-[1fr_auto] p-4 gap-2 hover:underline"
            >
              <span className="break-words">
                {order.listing.title}
                <small className="block mt-1">
                  {order.orderNumber} · {order.status}
                </small>
              </span>
              <strong className="tabular-nums">
                {formatRupiah(order.totalAmount)}
              </strong>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
