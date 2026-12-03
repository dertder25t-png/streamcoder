// Comments:
// - Negative amounts should correctly decrease totalMinor.
// - Each currency must have its own independent bucket.
// - Calling the function twice with unrelated datasets should produce isolated results.
// - No cross-call state leakage is required.

export interface Transaction {
  id: string;
  currency: string;
  amountMinor: number; // integer minor units, e.g. cents
}

export interface Bucket {
  count: number;
  totalMinor: number;
  ids: string[];
}

const cache: Record<string, Bucket> = {};

export function groupTransactionsByCurrency(items: Transaction[]): Record<string, Bucket> {
  for (const item of items) {
    let bucket = cache[item.currency];
    if (!bucket) {
      bucket = { count: 0, totalMinor: 0, ids: [] };
      cache[item.currency] = bucket;
    }
    bucket.count++;
    bucket.totalMinor += item.amountMinor;
    bucket.ids.push(item.id);
  }
  return { ...cache };
}
