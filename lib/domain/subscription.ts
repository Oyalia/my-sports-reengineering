export const PREMIUM_SUBSCRIPTION_PRICE_UAH = 299;
export const PREMIUM_SUBSCRIPTION_CURRENCY = "UAH";

const ORDER_ID_PREFIX = "sub";
const ORDER_ID_PATTERN = /^sub_([a-zA-Z0-9-]+)_(\d{10,16})$/;

export interface ParsedSubscriptionOrder {
  userId: string;
  timestamp: number;
}

/**
 * Creates a structured, verifiable LiqPay order_id for a user's subscription purchase.
 */
export function buildSubscriptionOrderId(userId: string, nowMs: number = Date.now()): string {
  const cleanUserId = userId.trim();
  if (!cleanUserId || cleanUserId.includes("_")) {
    throw new Error("Invalid userId for subscription order");
  }
  return `${ORDER_ID_PREFIX}_${cleanUserId}_${nowMs}`;
}

/**
 * Safely parses and validates a subscription order_id.
 * Returns null if the format does not match the expected contract.
 */
export function parseSubscriptionOrderId(orderId: string): ParsedSubscriptionOrder | null {
  const match = ORDER_ID_PATTERN.exec(orderId.trim());
  if (!match) return null;

  const timestamp = Number(match[2]);
  if (!Number.isFinite(timestamp) || timestamp <= 0) return null;

  return {
    userId: match[1],
    timestamp,
  };
}

/**
 * Verifies that a webhook payment satisfies the Premium subscription business rules.
 */
export function isValidPremiumPayment(params: {
  status: string;
  amount?: number;
  currency?: string;
}): boolean {
  const isSuccessStatus = params.status === "success" || params.status === "sandbox";
  if (!isSuccessStatus) return false;

  if (params.currency !== undefined && params.currency !== PREMIUM_SUBSCRIPTION_CURRENCY) {
    return false;
  }

  if (params.amount !== undefined && params.amount < PREMIUM_SUBSCRIPTION_PRICE_UAH) {
    return false;
  }

  return true;
}
