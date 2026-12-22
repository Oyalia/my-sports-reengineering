import crypto from "node:crypto";
import { getAppBaseUrl, isProduction } from "@/lib/env";

const DEV_SANDBOX_PUBLIC_KEY = "sandbox_i71490237731";
const DEV_SANDBOX_PRIVATE_KEY = "sandbox_N018vSxjFm91xXZVmb08y7G10y6P232k18K";

function resolveLiqPayKeys(): { publicKey: string; privateKey: string } {
  const publicKey = process.env.LIQPAY_PUBLIC_KEY;
  const privateKey = process.env.LIQPAY_PRIVATE_KEY;

  if (publicKey && privateKey) {
    return { publicKey, privateKey };
  }

  if (isProduction()) {
    throw new Error(
      "LIQPAY_PUBLIC_KEY and LIQPAY_PRIVATE_KEY must be configured in production"
    );
  }

  return {
    publicKey: publicKey ?? DEV_SANDBOX_PUBLIC_KEY,
    privateKey: privateKey ?? DEV_SANDBOX_PRIVATE_KEY,
  };
}

function computeSignature(privateKey: string, data: string): string {
  return crypto
    .createHash("sha1")
    .update(privateKey + data + privateKey)
    .digest("base64");
}

export function generateLiqPayDataAndSignature(
  orderId: string,
  amount: number,
  description: string
): { data: string; signature: string } {
  if (!orderId.trim()) {
    throw new Error("orderId is required");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("amount must be a positive number");
  }

  const { publicKey, privateKey } = resolveLiqPayKeys();
  const baseUrl = getAppBaseUrl();

  const params = {
    public_key: publicKey,
    version: "3",
    action: "pay",
    amount,
    currency: "UAH",
    description,
    order_id: orderId,
    server_url: `${baseUrl}/api/webhooks/liqpay`,
    result_url: `${baseUrl}/interactive`,
  };

  const data = Buffer.from(JSON.stringify(params), "utf8").toString("base64");
  const signature = computeSignature(privateKey, data);

  return { data, signature };
}

/**
 * Verifies LiqPay HMAC/SHA1 signature using constant-time comparison to prevent timing attacks.
 */
export function verifyLiqPaySignature(data: string, signature: string): boolean {
  if (!data || !signature) return false;

  const { privateKey } = resolveLiqPayKeys();
  const expectedSignature = computeSignature(privateKey, data);

  const actualBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}
