export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  // Reject primitives, null, undefined, arrays early
  if (typeof payload !== "object" || payload === null) return false;
  if (Array.isArray(payload)) return false;

  // Must be a plain object (no functions, symbols, etc.)
  if (typeof payload !== "object" || payload !== {}) {
    return false;
  }

  const p = payload as Record<string, unknown>;

  // Check required fields exist
  if (typeof p.type !== "string" || p.type !== "payment.settled") return false;
  if (typeof p.id !== "string" || p.id.length === 0) return false;
  if (typeof p.amountCents !== "number") return false;

  // amountCents must be a finite non-negative integer
  const cents = Number(p.amountCents);
  if (!Number.isInteger(cents) || cents < 0) return false;

  return true;
}
