import { z } from "zod";
import { infrai } from "./infrai_sms.js";

export const paymentEvent = z.object({ id: z.string().min(1), accountId: z.string().min(1), amountCents: z.number().int().positive(), currency: z.string().length(3), phone: z.string().min(7), riskScore: z.number().min(0).max(1) });
export type PaymentEvent = z.infer<typeof paymentEvent>;

export function shouldAlert(event: PaymentEvent): boolean { return event.riskScore >= 0.7 || event.amountCents >= 100000; }

export async function processPayment(raw: unknown) {
  const event = paymentEvent.parse(raw);
  const decision = shouldAlert(event) ? "alert" : "allow";
  const audit = { paymentId: event.id, accountId: event.accountId, decision, riskScore: event.riskScore, recordedAt: new Date().toISOString() };
  if (decision === "alert") {
    await infrai.sms.send({ to: event.phone, body: `Payment ${event.id} needs review: ${event.currency} ${(event.amountCents / 100).toFixed(2)}`, idempotency_key: `payment-${event.id}` }, `payment-${event.id}`);
  }
  return audit;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const input = process.env.PAYMENT_EVENT;
  if (!input) throw new Error("PAYMENT_EVENT must contain JSON");
  console.log(await processPayment(JSON.parse(input)));
}
