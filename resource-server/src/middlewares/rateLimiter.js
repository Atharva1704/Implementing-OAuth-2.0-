import rateLimiter from "../config/rateLimiter.js";

const rateLimit = (req, res, next) => {
  const clientId = req.user.clientId;

  const allowed = rateLimiter.allowRequest(clientId);

  if (!allowed) {
    return res.status(429).json({
      message: "Rate limit exceeded.",
    });
  }

  next();
};

export default rateLimit;
