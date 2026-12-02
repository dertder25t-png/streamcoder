import { Transaction, Bucket } from './types'; // Assuming types are defined in a separate file

const DEFAULT_BUCKET: Bucket = { count: 0, totalMinor: 0, ids: [] };

export function groupTransactionsByCurrency(items: Transaction[]): Record<string, Bucket> {
  const cache: Record<string, Bucket> = {};

  for (const item of items) {
    if (!item.currency) continue; // Skip transactions without a valid currency
    const bucket = cache[item.currency] ?? { ...DEFAULT_BUCKET };
    bucket.count++;
    bucket.totalMinor += item.amountMinor;
    bucket.ids.push(item.id);
    cache[item.currency] = bucket;
  }

  return cache;
}
