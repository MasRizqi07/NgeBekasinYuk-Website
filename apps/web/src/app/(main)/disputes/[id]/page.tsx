import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { prisma } from "@/server/db/prisma";
import { formatRupiah } from "@/lib/utils";
import { Reply } from "./Reply";

export const metadata = { title: "Ruang mediasi | NgeBekasinYuk" };
const active = ["OPEN", "AWAITING_SELLER", "UNDER_REVIEW", "INVESTIGATING"];

async function participant(id: string) {
  const user = await validateAuthoritativeSession();
  if (!user) redirect(`/login?next=${encodeURIComponent("/disputes/" + id)}`);
  const dispute = await prisma.dispute.findFirst({
    where: {
      id,
      ...(user.role === "ADMIN"
        ? {}
        : { order: { OR: [{ buyerId: user.id }, { sellerId: user.id }] } }),
    },
    select: {
      disputeNumber: true,
      status: true,
      description: true,
      adminNotes: true,
      decidedAt: true,
      order: {
        select: {
          buyerId: true,
          id: true,
          orderNumber: true,
          totalAmount: true,
          listing: { select: { title: true } },
          buyer: { select: { name: true } },
          seller: { select: { name: true } },
        },
      },
    },
  });
  if (!dispute) notFound();
  return { user, dispute };
}

async function respond(id: string, _previous: string, form: FormData) {
  "use server";
  const { user, dispute } = await participant(id);
  const text = form.get("message");
  if (typeof text !== "string" || !text.trim() || text.length > 2000)
    return "Isi pesan hingga 2.000 karakter.";
  const role =
    user.role === "ADMIN"
      ? "ADMIN"
      : user.id === dispute.order.buyerId
        ? "BUYER"
        : "SELLER";
  try {
    const sent = await prisma.$transaction(async (tx) => {
      const claim = await tx.dispute.updateMany({
        where: { id, status: { in: active }, decidedAt: null },
        data: {
          updatedAt: new Date(),
          ...(role === "SELLER" &&
            dispute.status === "OPEN" && { status: "UNDER_REVIEW" }),
        },
      });
      if (!claim.count) return false;
      await tx.disputeMessage.create({
        data: {
          disputeId: id,
          senderId: user.id,
          senderName: user.name,
          senderRole: role,
          message: text.trim(),
        },
      });
      return true;
    });
    if (!sent) return "Tiket sudah ditutup. Muat ulang untuk melihat hasilnya.";
  } catch {
    return "Pengiriman gagal. Periksa diskusi sebelum mencoba lagi.";
  }
  revalidatePath(`/disputes/${id}`);
  return "";
}

export default async function DisputePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page } = await searchParams;
  const number =
    typeof page === "string" && /^[1-9]\d{0,4}$/.test(page) ? Number(page) : 1;
  const { dispute, user } = await participant(id);
  const { order } = dispute;
  const messages = await prisma.disputeMessage.findMany({
    where: { disputeId: id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 31,
    skip: (number - 1) * 30,
    select: {
      id: true,
      message: true,
      senderRole: true,
      senderName: true,
      createdAt: true,
    },
  });
  const open = active.includes(dispute.status) && !dispute.decidedAt;
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 space-y-5 break-words">
      <Link
        className="inline-flex items-center min-h-11 font-bold text-primary hover:underline"
        href={user.role === "ADMIN" ? "/admin/disputes" : `/orders/${order.id}`}
      >
        {user.role === "ADMIN" ? "Antrean mediasi" : order.orderNumber}
      </Link>
      <h1 className="text-2xl font-black">
        Ruang mediasi · {dispute.disputeNumber}
      </h1>
      <section className="space-y-3 p-5 rounded-2xl bg-surface-container-lowest">
        <h2 className="text-lg font-bold">{order.listing.title}</h2>
        <p>
          Pembeli {order.buyer.name} · Penjual {order.seller.name}
        </p>
        <p className="text-sm font-bold text-primary">
          {open
            ? `Menunggu putusan · Dana dibekukan ${formatRupiah(order.totalAmount)}`
            : dispute.status === "RESOLVED_BUYER"
              ? "Dana dikembalikan ke pembeli"
              : dispute.status === "RESOLVED_SELLER"
                ? "Dana dicairkan ke penjual"
                : "Tiket ditutup"}
        </p>
        <p>{dispute.description}</p>
        {!open && dispute.adminNotes && (
          <p>
            <strong>Alasan putusan</strong> {dispute.adminNotes}
          </p>
        )}
      </section>
      <h2 className="font-bold text-lg">Diskusi sengketa</h2>
      <ol className="space-y-3">
        {messages
          .slice(0, 30)
          .reverse()
          .map((entry) => (
            <li
              key={entry.id}
              className="p-4 rounded-xl bg-surface-container-lowest"
            >
              <strong>{entry.senderName}</strong> · {entry.senderRole}
              <time
                className="block text-sm text-on-surface-variant"
                dateTime={entry.createdAt.toISOString()}
              >
                {entry.createdAt.toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}{" "}
                WIB
              </time>
              <p className="mt-2 whitespace-pre-wrap">{entry.message}</p>
            </li>
          ))}
      </ol>
      {!messages.length && <p>Belum ada pesan di halaman ini.</p>}
      {messages.length > 30 && (
        <Link
          className="inline-flex items-center min-h-11 underline mr-4"
          href={`?page=${number + 1}`}
        >
          Pesan sebelumnya
        </Link>
      )}
      {number > 1 && (
        <Link
          className="inline-flex items-center min-h-11 underline"
          href={`?page=${number - 1}`}
        >
          Pesan berikutnya
        </Link>
      )}
      {open && number === 1 && <Reply action={respond.bind(null, id)} />}
    </div>
  );
}
