export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  // Reject null, primitives, arrays early
  if (payload === null || typeof payload !== "object") return false;
  if (Array.isArray(payload)) return false;

  // payload is now a non-null object
  const p = payload as Record<string, unknown>;

  // Check required fields exist
  if (typeof p.type !== "string" || p.type !== "payment.settled") return false;
  if (typeof p.id !== "string" || p.id.length === 0) return false;
  if (typeof p.amountCents !== "number") return false;

  // amountCents must be an integer (no fractional part) and non-negative
  const amountCents = Number(p.amountCents);
  if (!Number.isInteger(amountCents)) return false;
  if (amountCents < 0) return false;

  return true;
}
