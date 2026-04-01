import { getRequestFingerprint } from "@/server/lib/request";

type RateLimitOptions = {
  key: string;
  max: number;
  windowMs: number;
  segments?: Array<string | number | undefined>;
};

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

declare global {
  // eslint-disable-next-line no-var
  var __vershopRateLimitStore: Map<string, RateLimitBucket> | undefined;
}

const MAX_BUCKETS = 5000;

function getStore() {
  if (!globalThis.__vershopRateLimitStore) {
    globalThis.__vershopRateLimitStore = new Map<string, RateLimitBucket>();
  }

  return globalThis.__vershopRateLimitStore;
}

function pruneExpiredBuckets(store: Map<string, RateLimitBucket>, now: number) {
  for (const [bucketKey, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(bucketKey);
    }
  }

  if (store.size <= MAX_BUCKETS) {
    return;
  }

  const sortedKeys = [...store.entries()]
    .sort((left, right) => left[1].resetAt - right[1].resetAt)
    .slice(0, store.size - MAX_BUCKETS)
    .map(([bucketKey]) => bucketKey);

  sortedKeys.forEach((bucketKey) => store.delete(bucketKey));
}

export async function assertRateLimit({ key, max, windowMs, segments = [] }: RateLimitOptions) {
  const store = getStore();
  const now = Date.now();
  pruneExpiredBuckets(store, now);

  const fingerprint = await getRequestFingerprint(segments);
  const bucketKey = `${key}:${fingerprint}`;
  const current = store.get(bucketKey);

  if (!current || current.resetAt <= now) {
    store.set(bucketKey, {
      count: 1,
      resetAt: now + windowMs,
    });
    return;
  }

  if (current.count >= max) {
    const waitSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    throw new Error(`Terlalu banyak permintaan. Coba lagi dalam ${waitSeconds} detik.`);
  }

  current.count += 1;
  store.set(bucketKey, current);
}
