class TokenBucket {
  constructor(capacity, refillRate) {
    this.capacity = capacity;
    this.refillRate = refillRate; // tokens per second

    this.buckets = new Map();
  }

  allowRequest(clientId) {
    const now = Date.now();

    let bucket = this.buckets.get(clientId);

    if (!bucket) {
      bucket = {
        tokens: this.capacity,
        lastRefill: now,
      };
    }

    // Refill tokens
    const elapsedSeconds = (now - bucket.lastRefill) / 1000;

    bucket.tokens = Math.min(
      this.capacity,
      bucket.tokens + elapsedSeconds * this.refillRate
    );

    bucket.lastRefill = now;

    if (bucket.tokens < 1) {
      this.buckets.set(clientId, bucket);
      return false;
    }

    bucket.tokens--;

    this.buckets.set(clientId, bucket);

    return true;
  }
}

export default TokenBucket;
