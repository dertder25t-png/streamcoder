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

const DEFAULT_BUCKET: Bucket = { count: 0, totalMinor: 0, ids: [] };

export function groupTransactionsByCurrency(items: Transaction[]): Record<string, Bucket> {
  const result: Record<string, Bucket> = {};

  for (const item of items) {
    let bucket = result[item.currency];
    if (!bucket) {
      bucket = { ...DEFAULT_BUCKET };
      result[item.currency] = bucket;
    }
    bucket.count++;
    bucket.totalMinor += item.amountMinor;
    bucket.ids.push(item.id);
  }

  return result;
}
