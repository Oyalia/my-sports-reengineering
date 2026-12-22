import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyLiqPaySignature } from "@/lib/liqpay";
import { isValidPremiumPayment, parseSubscriptionOrderId } from "@/lib/domain/subscription";
import { liqPayWebhookPayloadSchema } from "@/lib/validations/webhook";
import { createLogger } from "@/lib/logger";

const log = createLogger("liqpay-webhook");

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const rawData = formData.get("data");
    const rawSignature = formData.get("signature");

    if (typeof rawData !== "string" || typeof rawSignature !== "string" || !rawData || !rawSignature) {
      return NextResponse.json({ error: "Missing data or signature" }, { status: 400 });
    }

    if (!verifyLiqPaySignature(rawData, rawSignature)) {
      log.warn("Rejected LiqPay webhook with invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    let jsonPayload: unknown;
    try {
      const decodedText = Buffer.from(rawData, "base64").toString("utf8");
      jsonPayload = JSON.parse(decodedText);
    } catch {
      return NextResponse.json({ error: "Malformed payment payload" }, { status: 400 });
    }

    const parsed = liqPayWebhookPayloadSchema.safeParse(jsonPayload);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment payload schema" }, { status: 400 });
    }

    const payload = parsed.data;
    if (!isValidPremiumPayment(payload)) {
      log.info("Ignored non-qualifying LiqPay webhook", {
        status: payload.status,
        amount: payload.amount,
        currency: payload.currency,
      });
      return NextResponse.json({ status: "ignored" });
    }

    const order = parseSubscriptionOrderId(payload.order_id);
    if (!order) {
      return NextResponse.json({ error: "Invalid order_id format" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: order.userId },
      data: { tier: "PREMIUM" },
    });

    log.info("Upgraded user to PREMIUM via LiqPay", {
      userId: order.userId,
      orderId: payload.order_id,
    });

    return NextResponse.json({ status: "success" });
  } catch (error) {
    log.error("LiqPay webhook processing error", { error });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
