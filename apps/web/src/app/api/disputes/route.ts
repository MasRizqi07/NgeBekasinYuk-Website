import { z } from "zod";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import {
  DisputeDomainError,
  DisputeService,
} from "@/domain/dispute/DisputeService";

const input = z.strictObject({
  orderId: z.string().min(1).max(100),
  description: z.string().trim().min(1).max(2000),
  reason: z.enum([
    "ITEM_DEFECT",
    "NOT_AS_DESCRIBED",
    "WRONG_ITEM",
    "IMEI_BLOCKED",
    "ICLOUD_LOCKED",
  ]),
});

export async function POST(request: Request) {
  const session = await validateAuthoritativeSession();
  if (!session)
    return Response.json(
      { message: "Masuk untuk mengajukan komplain." },
      { status: 401 },
    );
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json"
  ) {
    return Response.json({ message: "Gunakan format JSON." }, { status: 415 });
  }
  const body = input.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return Response.json(
      { message: "Periksa kategori dan uraian kendala." },
      { status: 400 },
    );
  try {
    const { id } = await DisputeService.openDispute({
      ...body.data,
      buyerId: session.id,
    });
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    if (error instanceof DisputeDomainError) {
      if (["FORBIDDEN_NOT_BUYER", "ORDER_NOT_FOUND"].includes(error.code)) {
        return Response.json(
          { message: "Pesanan tidak ditemukan." },
          { status: 404 },
        );
      }
      return Response.json({ message: error.message }, { status: 409 });
    }
    return Response.json(
      { message: "Periksa status pesanan sebelum mengirim ulang." },
      { status: 500 },
    );
  }
}
