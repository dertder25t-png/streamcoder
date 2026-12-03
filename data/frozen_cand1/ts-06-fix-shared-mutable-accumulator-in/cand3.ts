// Tricky edge cases:
// - Negative refund amounts should decrease totalMinor accurately
// - Calling the function twice with unrelated datasets should produce completely isolated results
// - Negative amounts should not affect the count
// - Non-existent currency codes should create new buckets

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
    bucket.count += 1;
    bucket.totalMinor += item.amountMinor;
    bucket.ids.push(item.id);
  }
  return cache;
}
