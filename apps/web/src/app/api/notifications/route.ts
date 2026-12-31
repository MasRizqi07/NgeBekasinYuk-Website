import { z } from "zod";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { prisma } from "@/server/db/prisma";

const mutation = z.union([
  z.strictObject({ id: z.string().min(1).max(128) }),
  z.strictObject({ all: z.literal(true) }),
]);

export async function GET() {
  const user = await validateAuthoritativeSession();
  if (!user) return Response.json({}, { status: 401 });
  const where = { userId: user.id };
  const [rows, unread] = await prisma.$transaction(
    [
      prisma.notification.findMany({
        where,
        take: 50,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          type: true,
          title: true,
          message: true,
          isRead: true,
          createdAt: true,
          linkUrl: true,
        },
      }),
      prisma.notification.count({ where: { ...where, isRead: false } }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  const notifications = rows.map(({ linkUrl, ...row }) => ({
    ...row,
    link:
      linkUrl &&
      /^\/(orders|chat|disputes|wallet|profile)(\/[\w-]+)?$/.test(linkUrl)
        ? linkUrl
        : null,
  }));
  return Response.json(
    { owner: user.id, notifications, unread },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function PATCH(request: Request) {
  const user = await validateAuthoritativeSession();
  if (!user) return Response.json({}, { status: 401 });
  const parsed = mutation.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({}, { status: 400 });
  await prisma.notification.updateMany({
    where: {
      userId: user.id,
      isRead: false,
      ...("id" in parsed.data ? { id: parsed.data.id } : {}),
    },
    data: { isRead: true },
  });
  return new Response(null, { status: 204 });
}
