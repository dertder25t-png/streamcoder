// Tricky edge cases:
// - null or undefined should return false
// - non-objects should return false
// - non-string id should return false
// - non-integer or negative amountCents should return false
// - fractional amountCents should return false

export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  if (payload === null || payload === undefined) return false;
  if (typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  return (
    p.type === "payment.settled" &&
    typeof p.id === "string" &&
    p.id.length > 0 &&
    typeof p.amountCents === "number" &&
    p.amountCents >= 0 &&
    Number.isInteger(p.amountCents)
  );
}
