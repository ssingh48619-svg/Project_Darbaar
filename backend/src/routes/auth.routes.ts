import { Router } from "express";
import {
  register,
  login,
  logout,
  getMe,
  updateMe,
  verifyOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createAuthRateLimiter,
  createOtpRateLimiter,
} from "../middleware/rateLimit";
import {
  RegisterSchema,
  LoginSchema,
  VerifyOtpSchema,
  ResendOtpSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  UpdateProfileSchema,
} from "../validators/auth.validator";

const router = Router();

const authLimiter = createAuthRateLimiter();
const otpLimiter = createOtpRateLimiter();

router.post("/register", authLimiter, validate(RegisterSchema), register);
router.post("/verify-otp", otpLimiter, validate(VerifyOtpSchema), verifyOtp);
router.post("/resend-otp", otpLimiter, validate(ResendOtpSchema), resendOtp);
router.post("/login", authLimiter, validate(LoginSchema), login);
router.post("/forgot-password", authLimiter, validate(ForgotPasswordSchema), forgotPassword);
router.post("/reset-password", authLimiter, validate(ResetPasswordSchema), resetPassword);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);
router.patch("/me", authenticate, validate(UpdateProfileSchema), updateMe);

export default router;
