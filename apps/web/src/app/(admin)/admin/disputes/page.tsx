import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { formatRupiah } from "@/lib/utils";
import { VerdictForm } from "./VerdictForm";

export const metadata = { title: "Antrean mediasi | NgeBekasinYuk" };

export default async function DisputesPage({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string; page?: string }>;
}) {
  const session = await validateAuthoritativeSession();
  if (session?.role !== "ADMIN") redirect("/");
  const { ticket, page } = await searchParams;
  const number =
    typeof page === "string" && /^[1-9]\d{0,4}$/.test(page) ? Number(page) : 1;
  const queue = await prisma.dispute.findMany({
    where: {
      decidedAt: null,
      status: {
        in: ["OPEN", "UNDER_REVIEW", "AWAITING_SELLER", "INVESTIGATING"],
      },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: 21,
    skip: (number - 1) * 20,
    select: {
      id: true,
      disputeNumber: true,
      reason: true,
      description: true,
      order: {
        select: {
          orderNumber: true,
          itemPrice: true,
          totalAmount: true,
          listing: { select: { title: true } },
          seller: { select: { name: true } },
          buyer: { select: { name: true } },
        },
      },
    },
  });
  const tickets = queue.slice(0, 20);
  const current = ticket
    ? tickets.find((item) => item.id === ticket)
    : tickets[0];
  return (
    <div className="space-y-6">
      <h1 className="font-black text-2xl">Antrean Mediasi Aktif</h1>
      <div className="grid gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
        <nav aria-label="Antrean sengketa" className="space-y-2">
          {tickets.map((item) => (
            <Link
              key={item.id}
              href={`/admin/disputes?page=${number}&ticket=${item.id}`}
              aria-current={item.id === current?.id ? "page" : undefined}
              className="block break-words p-4 rounded-xl bg-surface-container-lowest aria-current:ring-2 aria-current:ring-primary hover:underline"
            >
              <strong className="text-primary">{item.disputeNumber}</strong>
              <span className="block text-sm mt-1">
                {item.order.listing.title}
              </span>
            </Link>
          ))}
          {number > 1 && (
            <Link
              className="inline-flex items-center min-h-11 underline mr-4"
              href={`?page=${number - 1}`}
            >
              Sebelumnya
            </Link>
          )}
          {queue.length > 20 && (
            <Link
              className="inline-flex items-center min-h-11 underline"
              href={`?page=${number + 1}`}
            >
              Berikutnya
            </Link>
          )}
        </nav>
        {current ? (
          <section className="space-y-4 min-w-0">
            <div className="p-5 bg-surface-container-lowest rounded-2xl space-y-3 break-words">
              <h2 className="font-bold text-xl">{current.disputeNumber}</h2>
              <p>
                {current.order.listing.title} · {current.order.orderNumber}
              </p>
              <p>
                Pembeli {current.order.buyer.name} · Penjual{" "}
                {current.order.seller.name}
              </p>
              <p>{current.description}</p>
              <Link
                className="inline-flex items-center min-h-11 underline font-bold text-primary"
                href={`/disputes/${current.id}`}
              >
                Baca dan balas diskusi
              </Link>
            </div>
            <VerdictForm
              key={current.id}
              id={current.id}
              ticket={current.disputeNumber}
              refund={formatRupiah(current.order.totalAmount)}
              release={formatRupiah(current.order.itemPrice)}
            />
          </section>
        ) : (
          <p>
            {ticket
              ? "Tiket sudah keluar dari antrean ini."
              : "Tidak ada tiket di halaman ini."}
          </p>
        )}
      </div>
    </div>
  );
}
