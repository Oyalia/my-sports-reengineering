import {
  buildSubscriptionOrderId,
  isValidPremiumPayment,
  parseSubscriptionOrderId,
  PREMIUM_SUBSCRIPTION_PRICE_UAH,
} from "@/lib/domain/subscription";

describe("Subscription Domain Logic", () => {
  it("builds and parses valid subscription order IDs", () => {
    const orderId = buildSubscriptionOrderId("clx123abc", 1700000000000);
    expect(orderId).toBe("sub_clx123abc_1700000000000");

    const parsed = parseSubscriptionOrderId(orderId);
    expect(parsed).toEqual({ userId: "clx123abc", timestamp: 1700000000000 });
  });

  it("rejects invalid userIds and malformed orderIds", () => {
    expect(() => buildSubscriptionOrderId("")).toThrow();
    expect(() => buildSubscriptionOrderId("bad_user_id")).toThrow();
    expect(parseSubscriptionOrderId("invalid")).toBeNull();
    expect(parseSubscriptionOrderId("sub_user_notanumber")).toBeNull();
  });

  it("validates payment status, currency, and minimum price", () => {
    expect(
      isValidPremiumPayment({
        status: "success",
        amount: PREMIUM_SUBSCRIPTION_PRICE_UAH,
        currency: "UAH",
      })
    ).toBe(true);
    expect(isValidPremiumPayment({ status: "sandbox", amount: 500, currency: "UAH" })).toBe(true);
    expect(isValidPremiumPayment({ status: "failure", amount: 299, currency: "UAH" })).toBe(false);
    expect(isValidPremiumPayment({ status: "success", amount: 100, currency: "UAH" })).toBe(false);
    expect(isValidPremiumPayment({ status: "success", amount: 299, currency: "USD" })).toBe(false);
  });
});
