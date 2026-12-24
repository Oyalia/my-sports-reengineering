/**
 * @jest-environment node
 */
import { POST } from "@/app/api/webhooks/liqpay/route";
import { verifyLiqPaySignature } from "@/lib/liqpay";
import { prisma } from "@/lib/prisma";

jest.mock("@/lib/liqpay", () => ({
  verifyLiqPaySignature: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      update: jest.fn(),
    },
  },
}));

function encodePayload(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64");
}

function createWebhookRequest(data?: string, signature?: string): Request {
  const formData = new FormData();
  if (data !== undefined) formData.append("data", data);
  if (signature !== undefined) formData.append("signature", signature);
  return new Request("http://localhost/api/webhooks/liqpay", {
    method: "POST",
    body: formData,
  });
}

describe("LiqPay Webhook API Security & Behavior", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 400 if data or signature is missing", async () => {
    const res = await POST(createWebhookRequest());
    expect(res.status).toBe(400);
  });

  it("returns 403 if signature is invalid", async () => {
    (verifyLiqPaySignature as jest.Mock).mockReturnValue(false);
    const res = await POST(createWebhookRequest("some_data", "invalid_sig"));
    expect(res.status).toBe(403);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("returns 400 if base64 payload is not valid JSON", async () => {
    (verifyLiqPaySignature as jest.Mock).mockReturnValue(true);
    const badBase64 = Buffer.from("{not-json", "utf8").toString("base64");
    const res = await POST(createWebhookRequest(badBase64, "valid_sig"));
    expect(res.status).toBe(400);
  });

  it("ignores payment if amount is below Premium price (price tampering defense)", async () => {
    (verifyLiqPaySignature as jest.Mock).mockReturnValue(true);
    const data = encodePayload({
      status: "success",
      order_id: "sub_user123_1700000000000",
      amount: 1,
      currency: "UAH",
    });

    const res = await POST(createWebhookRequest(data, "valid_sig"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.status).toBe("ignored");
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("returns 400 if order_id does not match subscription contract", async () => {
    (verifyLiqPaySignature as jest.Mock).mockReturnValue(true);
    const data = encodePayload({
      status: "success",
      order_id: "malformed_order",
      amount: 299,
      currency: "UAH",
    });

    const res = await POST(createWebhookRequest(data, "valid_sig"));
    expect(res.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("upgrades user to PREMIUM when signature, payload, amount, and order_id are valid", async () => {
    (verifyLiqPaySignature as jest.Mock).mockReturnValue(true);
    (prisma.user.update as jest.Mock).mockResolvedValue({ id: "user123", tier: "PREMIUM" });

    const data = encodePayload({
      status: "success",
      order_id: "sub_user123_1700000000000",
      amount: 299,
      currency: "UAH",
    });

    const res = await POST(createWebhookRequest(data, "valid_sig"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.status).toBe("success");
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user123" },
      data: { tier: "PREMIUM" },
    });
  });
});
