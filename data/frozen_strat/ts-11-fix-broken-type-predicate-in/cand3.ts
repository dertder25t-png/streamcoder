export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  if (payload === null || typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  if (typeof p.type !== "string" || p.type !== "payment.settled") return false;
  if (typeof p.id !== "string" || p.id.length === 0) return false;
  if (typeof p.amountCents !== "number" || p.amountCents < 0 || !Number.isInteger(p.amountCents)) return false;
  return true;
}
