import { z } from "zod";

/** Shape of `PushSubscription.toJSON()` from the browser. */
export const pushSubscriptionSchema = z.object({
  endpoint: z.url().startsWith("https://"),
  keys: z.object({
    p256dh: z.string().min(1).max(200),
    auth: z.string().min(1).max(100),
  }),
});

export type PushSubscriptionInput = z.infer<typeof pushSubscriptionSchema>;
