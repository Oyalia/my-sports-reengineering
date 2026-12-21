import { z } from "zod";

export const liqPayWebhookPayloadSchema = z.object({
  status: z.string().min(1),
  order_id: z.string().min(1),
  amount: z.coerce.number().positive().optional(),
  currency: z.string().min(3).max(5).optional(),
  payment_id: z.union([z.string(), z.number()]).optional(),
});

export type LiqPayWebhookPayload = z.infer<typeof liqPayWebhookPayloadSchema>;
