import { generateLiqPayDataAndSignature, verifyLiqPaySignature } from "@/lib/liqpay";

describe("LiqPay Domain & Security Logic", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("generates valid base64 data and SHA1 signature", () => {
    const result = generateLiqPayDataAndSignature("test_order_123", 299, "Test");
    expect(typeof result.data).toBe("string");
    expect(typeof result.signature).toBe("string");
    const decoded = JSON.parse(Buffer.from(result.data, "base64").toString("utf8"));
    expect(decoded.amount).toBe(299);
    expect(decoded.currency).toBe("UAH");
  });

  it("verifies its own generated signature using constant-time comparison", () => {
    const { data, signature } = generateLiqPayDataAndSignature("order_abc", 500, "Verify Test");
    expect(verifyLiqPaySignature(data, signature)).toBe(true);
  });

  it("rejects tampered signatures, empty values, and mismatched lengths", () => {
    const { data } = generateLiqPayDataAndSignature("order_abc", 500, "Verify Test");
    expect(verifyLiqPaySignature(data, "invalid_signature_string")).toBe(false);
    expect(verifyLiqPaySignature("", "sig")).toBe(false);
    expect(verifyLiqPaySignature(data, "")).toBe(false);
  });

  it("rejects empty orderId or non-positive amounts", () => {
    expect(() => generateLiqPayDataAndSignature("", 299, "Test")).toThrow("orderId is required");
    expect(() => generateLiqPayDataAndSignature("order_1", 0, "Test")).toThrow(
      "amount must be a positive number"
    );
  });

  it("refuses to use fallback sandbox keys in production when env keys are missing", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    delete process.env.LIQPAY_PUBLIC_KEY;
    delete process.env.LIQPAY_PRIVATE_KEY;

    expect(() => generateLiqPayDataAndSignature("order_prod", 299, "Prod")).toThrow(
      "LIQPAY_PUBLIC_KEY and LIQPAY_PRIVATE_KEY must be configured in production"
    );
  });
});
