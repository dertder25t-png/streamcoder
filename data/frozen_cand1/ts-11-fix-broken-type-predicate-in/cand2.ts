// Tricky edge cases:
// - payload is null or undefined
// - payload is an array
// - payload is a primitive (string, number, boolean)
// - payload is an object missing the 'type' or 'id' fields
// - payload is an object with 'type' but not 'amountCents'
// - payload is an object with 'amountCents' that is not a number
// - payload is an object with 'amountCents' that is a negative number
// - payload is an object with 'amountCents' that is a fractional number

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
  if (typeof p.amountCents !== "number" || p.amountCents < 0 || p.amountCents % 1 !== 0) return false;
  return true;
}
