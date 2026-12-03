export interface PaymentWebhook {
  type: "payment.settled";
  id: string;
  amountCents: number;
}

export function isPaymentWebhook(payload: unknown): payload is PaymentWebhook {
  if (payload === null || typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  const { type, id, amountCents } = p;
  return (
    type === "payment.settled" &&
    typeof id === "string" &&
    id.length > 0 &&
    typeof amountCents === "number" &&
    amountCents >= 0 &&
    amountCents === Math.floor(amountCents)
  );
}
