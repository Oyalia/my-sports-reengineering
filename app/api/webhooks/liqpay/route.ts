import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyLiqPaySignature } from "@/lib/liqpay";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const data = formData.get("data") as string;
    const signature = formData.get("signature") as string;

    if (!data || !signature) {
      return NextResponse.json({ error: "Missing data or signature" }, { status: 400 });
    }

    if (!verifyLiqPaySignature(data, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    const decodedData = JSON.parse(Buffer.from(data, "base64").toString("utf8"));
    
    // Check if the payment was successful
    if (decodedData.status === "success" || decodedData.status === "sandbox") {
      const orderId = decodedData.order_id as string;
      
      // We encoded userId in the order_id: "sub_USERID_TIMESTAMP"
      const parts = orderId.split("_");
      if (parts.length >= 2) {
        const userId = parts[1];
        
        // Upgrade the user to PREMIUM
        await prisma.user.update({
          where: { id: userId },
          data: { tier: "PREMIUM" }
        });
        
        console.log(`[LiqPay Webhook] User ${userId} upgraded to PREMIUM!`);
      }
    }

    return NextResponse.json({ status: "success" });
  } catch (error) {
    console.error("[LiqPay Webhook Error]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
