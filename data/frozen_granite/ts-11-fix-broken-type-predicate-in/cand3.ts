export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  // Reject null explicitly
  if (payload === null) return false;
  
  // Reject primitives and arrays
  if (
    payload === undefined ||
    typeof payload === "string" ||
    typeof payload === "number" ||
    typeof payload === "boolean" ||
    typeof payload === "bigint" ||
    Array.isArray(payload)
  ) {
    return false;
  }
  
  // Must be an object
  if (typeof payload !== "object") return false;
  
  // Plain object check: no prototype manipulation (simple guard)
  if (payload instanceof Date || payload instanceof RegExp) return false;
  
  const p = payload as Record<string, unknown>;
  
  // type must exist and equal exactly "payment.settled"
  if (
    typeof p.type !== "string" ||
    p.type !== "payment.settled"
  ) {
    return false;
  }
  
  // id must exist, be a non-empty string
  if (
    typeof p.id !== "string" ||
    p.id.length === 0
  ) {
    return false;
  }
  
  // amountCents must exist, be a number, be an integer, and be >= 0
  if (
    typeof p.amountCents !== "number" ||
    Number.isNaN(p.amountCents)
  ) {
    return false;
  }
  
  // Check integer: number is integer if not NaN and equals its rounded value
  const amountCentsInt = Math.trunc(p.amountCents);
  if (p.amountCents !== amountCentsInt) {
    return false;
  }
  
  // Check non-negative
  if (p.amountCents < 0) {
    return false;
  }
  
  return true;
}
