import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { OrderTransitionSchema } from "@/lib/validations";
import {
  assertTransition,
  type ActorRole,
  OrderStatus,
  OrderStateTransitionError,
} from "@/domain/order/OrderStateMachine";
import { EscrowLedgerService } from "@/domain/escrow/EscrowLedgerService";
import { executeOrderTransition } from "@/domain/order/orderTransitionService";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await validateAuthoritativeSession();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED", message: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { id: orderId } = await context.params;
    const body = await request.json();
    const validated = OrderTransitionSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { toStatus, shippingCourier, shippingAirwayBill, reason } = validated.data;

    // Fetch order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { escrowAccount: true },
    });

    if (!order) {
      return NextResponse.json({ error: "ORDER_NOT_FOUND", message: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    // Derive per-order capability for C2C users so BUYER accounts who publish listings
    // can fulfill/ship sales without leaving their buyer capabilities or mutating OrderStateMachine.
    const effectiveActorRole: ActorRole =
      session.role === "ADMIN"
        ? "ADMIN"
        : session.id === order.buyerId
        ? "BUYER"
        : session.id === order.sellerId
        ? "SELLER"
        : (session.role as ActorRole);

    // Enforce state machine rules
    try {
      assertTransition(order.status as OrderStatus, toStatus as OrderStatus, {
        actorId: session.id,
        actorRole: effectiveActorRole,
        order: {
          id: order.id,
          buyerId: order.buyerId,
          sellerId: order.sellerId,
          status: order.status as OrderStatus,
          shippingAirwayBill: order.shippingAirwayBill,
          inspectionExpiresAt: order.inspectionExpiresAt,
        },
      });
    } catch (err) {
      if (err instanceof OrderStateTransitionError) {
        return NextResponse.json(
          { error: err.code, message: err.message, fromStatus: err.fromStatus, toStatus: err.toStatus },
          { status: 422 }
        );
      }
      throw err;
    }

    if (toStatus === "DISPUTED" || order.status === "DISPUTED") {
      return NextResponse.json({ error: "DISPUTE_REQUIRED", message: "Gunakan ruang mediasi sengketa." }, { status: 422 });
    }
    if (toStatus === "COMPLETED") {
      if (effectiveActorRole !== "BUYER" && effectiveActorRole !== "ADMIN") {
        return NextResponse.json(
          { error: "FORBIDDEN", message: "Penjual tidak diizinkan melepaskan dana escrow sendiri." },
          { status: 403 }
        );
      }

      const releaseResult = await EscrowLedgerService.releaseEscrow({
        orderId: order.id,
        actorId: session.id,
        actorRole: effectiveActorRole,
      });

      return NextResponse.json({
        success: true,
        orderId: order.id,
        status: "COMPLETED",
        escrowReleased: true,
        releaseResult,
      });
    }

    // For other transitions (SHIPPED, PROCESSING, etc.)
    const updatedOrder = await executeOrderTransition({
      orderId: order.id,
      fromStatus: order.status as OrderStatus,
      toStatus: toStatus as OrderStatus,
      actor: {
        id: session.id,
        role: effectiveActorRole,
        name: session.name,
      },
      shippingCourier,
      shippingAirwayBill,
      reason,
      listingId: order.listingId,
      deliveredAt: order.deliveredAt,
      inspectionStartedAt: order.inspectionStartedAt,
      inspectionExpiresAt: order.inspectionExpiresAt,
    });

    if (!updatedOrder) {
      return NextResponse.json(
        {
          error: "ORDER_STATE_CHANGED",
          message: "Status pesanan telah berubah atau sedang diproses oleh permintaan lain. Silakan muat ulang.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("[Order/Transition] Error:", error);
    return NextResponse.json(
      { error: "INTERNAL_SERVER_ERROR", message: "Gagal memproses perubahan status pesanan." },
      { status: 500 }
    );
  }
}
