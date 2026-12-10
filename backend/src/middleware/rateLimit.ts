import rateLimit from "express-rate-limit";

function jsonLimitHandler(message: string) {
  return (_req: any, res: any) => {
    res.status(429).json({
      success: false,
      error: message,
    });
  };
}

export function createAuthRateLimiter(maxRequests = Number(process.env.RATE_LIMIT_AUTH_MAX) || 10) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: jsonLimitHandler(
      "Too many authentication attempts. Please wait 15 minutes before trying again."
    ),
  });
}

export function createOtpRateLimiter(maxRequests = Number(process.env.RATE_LIMIT_OTP_MAX) || 8) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: jsonLimitHandler(
      "Too many OTP verification or resend attempts. Please wait before trying again."
    ),
  });
}

export function createEnquiryRateLimiter(maxRequests = Number(process.env.RATE_LIMIT_ENQUIRY_MAX) || 15) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: jsonLimitHandler(
      "Submission rate limit reached. Please wait before sending additional requests."
    ),
  });
}

export function createUploadRateLimiter(maxRequests = Number(process.env.RATE_LIMIT_UPLOAD_MAX) || 20) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: jsonLimitHandler(
      "Upload rate limit exceeded. Please wait before uploading additional images."
    ),
  });
}
