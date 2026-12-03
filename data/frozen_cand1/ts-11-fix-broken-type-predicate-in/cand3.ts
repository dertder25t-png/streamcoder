// The type guard must handle:
// - null and undefined values
// - non-object types
// - arrays
// - objects missing the 'type' or 'id' properties
// - 'type' that is not "payment.settled"
// - 'id' that is not a non-empty string
// - 'amountCents' that is not an integer or is negative
// - 'amountCents' that is a fractional number

export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  if (payload === null || payload === undefined) return false;
  if (typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  if (typeof p.type !== "string" || p.type !== "payment.settled") return false;
  if (typeof p.id !== "string" || p.id.length === 0) return false;
  if (typeof p.amountCents !== "number" || !Number.isInteger(p.amountCents) || p.amountCents < 0) return false;
  return true;
}
