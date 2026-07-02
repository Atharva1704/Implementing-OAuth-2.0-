import TokenBucket from "./TokenBucket.js";

const rateLimiter = new TokenBucket(
  10, // bucket capacity
  2 // refill 2 tokens/sec
);

export default rateLimiter;
