// The trickiest edge cases include:
// - Handling negative amounts for refunds
// - Ensuring that the bucket for each currency is completely isolated
// - Handling edge cases where the same currency might appear in multiple calls
// - Cleaning up the cache when it's no longer needed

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
  return cache;
}
