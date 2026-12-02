export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  // Reject null, undefined, primitives, arrays
  if (payload === null || payload === undefined) return false;
  if (typeof payload !== "object") return false;
  if (Array.isArray(payload)) return false;

  const obj = payload as Record<string, unknown>;

  // Must have required keys
  if (typeof obj.type !== "string" || obj.type !== "payment.settled") return false;
  if (typeof obj.id !== "string" || obj.id.length === 0) return false;
  const amountCents = obj.amountCents;
  if (typeof amountCents !== "number") return false;

  // Non-negative integer check
  return Number.isInteger(amountCents) && amountCents >= 0;
}
