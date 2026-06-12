import crypto from "crypto";

const publicKey = process.env.LIQPAY_PUBLIC_KEY || "sandbox_i71490237731"; // Use your sandbox key
const privateKey = process.env.LIQPAY_PRIVATE_KEY || "sandbox_N018vSxjFm91xXZVmb08y7G10y6P232k18K"; // Use your sandbox key

export function generateLiqPayDataAndSignature(orderId: string, amount: number, description: string) {
  // Use deployed URL if available, otherwise localhost
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const params = {
    public_key: publicKey,
    version: "3",
    action: "pay",
    amount: amount,
    currency: "UAH",
    description: description,
    order_id: orderId,
    server_url: `${baseUrl}/api/webhooks/liqpay`,
    result_url: `${baseUrl}/interactive`,
  };

  const jsonString = JSON.stringify(params);
  const data = Buffer.from(jsonString).toString("base64");

  const signString = privateKey + data + privateKey;
  const signature = crypto.createHash("sha1").update(signString).digest("base64");

  return { data, signature };
}

export function verifyLiqPaySignature(data: string, signature: string): boolean {
  const signString = privateKey + data + privateKey;
  const expectedSignature = crypto.createHash("sha1").update(signString).digest("base64");
  return signature === expectedSignature;
}
