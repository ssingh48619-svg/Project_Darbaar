import crypto from "crypto";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { AuthenticatedRequest } from "../middleware/auth";
import { emailService } from "../services/email.service";
import { getJwtSecret, isProductionEnv } from "../config/env";
import { logAuditEvent } from "../services/audit.service";

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const BCRYPT_SALT_ROUNDS = 12;

function signToken(userId: string, role: string): string {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    expiresIn: JWT_EXPIRES_IN as any,
  });
}

function setAuthCookie(res: Response, token: string): void {
  res.cookie("ravo_token", token, {
    httpOnly: true,
    secure: isProductionEnv(),
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function generateSecureOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashToken(rawValue: string): string {
  return crypto
    .createHmac("sha256", getJwtSecret())
    .update(rawValue)
    .digest("hex");
}

function toSafeUserDto(user: any) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isKycVerified: Boolean(user.isKycVerified),
    preferredCurrency: user.preferredCurrency,
    preferredSalon: user.preferredSalon,
    country: user.country,
    phone: user.phone,
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { firstName, lastName, fullName, email, password, phone, preferredCurrency, role } = req.body;

    // Defense-in-depth: never allow elevated role assignment during public registration
    if (role !== undefined && role !== "client") {
      await logAuditEvent({
        action: "ROLE_ESCALATION_BLOCKED",
        entityType: "User",
        changes: { email: String(email || "").toLowerCase(), attemptedRole: role },
        req,
      });
      res.status(403).json({
        success: false,
        error: "Elevated roles cannot be requested during public registration.",
      });
      return;
    }

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: "Please provide both email address and password.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser && existingUser.isEmailVerified) {
      res.status(409).json({
        success: false,
        error: "An account with this email address is already registered. Please sign in.",
      });
      return;
    }

    const salt = await bcrypt.genSalt(BCRYPT_SALT_ROUNDS);
    const passwordHash = await bcrypt.hash(password, salt);
    const displayName = fullName || `${firstName || ""} ${lastName || ""}`.trim() || "Private Collector";

    const otp = generateSecureOtp();
    const otpHash = hashToken(`${cleanEmail}:${otp}`);
    const otpExpires = new Date(Date.now() + OTP_TTL_MS);
    const now = new Date();

    if (existingUser && !existingUser.isEmailVerified) {
      existingUser.fullName = displayName;
      existingUser.passwordHash = passwordHash;
      existingUser.role = "client";
      existingUser.isKycVerified = false;
      if (phone) existingUser.phone = phone.trim();
      existingUser.emailVerificationOtpHash = otpHash;
      existingUser.emailVerificationOtpExpires = otpExpires;
      existingUser.emailVerificationAttempts = 0;
      existingUser.lastOtpSentAt = now;
      await existingUser.save();
    } else {
      await User.create({
        fullName: displayName,
        email: cleanEmail,
        passwordHash,
        phone: phone ? phone.trim() : undefined,
        role: "client",
        preferredCurrency: preferredCurrency || "INR",
        isKycVerified: false,
        isEmailVerified: false,
        emailVerificationOtpHash: otpHash,
        emailVerificationOtpExpires: otpExpires,
        emailVerificationAttempts: 0,
        lastOtpSentAt: now,
      });
    }

    await emailService.sendRegistrationOtp({
      email: cleanEmail,
      fullName: displayName,
      otp,
    });

    await logAuditEvent({
      action: "USER_REGISTER_OTP_ISSUED",
      entityType: "User",
      changes: { email: cleanEmail, assignedRole: "client" },
      req,
    });

    res.status(200).json({
      success: true,
      requiresOtp: true,
      email: cleanEmail,
      message: `A 6-digit verification code has been dispatched to ${cleanEmail}.`,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to process registration at this time. Please try again shortly.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function verifyOtp(req: Request, res: Response): Promise<void> {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      res.status(400).json({
        success: false,
        error: "Please provide both email address and verification code.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select(
      "+emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationAttempts"
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: "No pending verification found for this email address.",
      });
      return;
    }

    if (user.isEmailVerified) {
      res.status(400).json({
        success: false,
        error: "Account email is already verified. Please sign in with your password.",
      });
      return;
    }

    if (!user.emailVerificationOtpHash || !user.emailVerificationOtpExpires) {
      res.status(400).json({
        success: false,
        error: "No active verification code found. Please request a new code.",
      });
      return;
    }

    if ((user.emailVerificationAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.emailVerificationOtpHash = undefined;
      user.emailVerificationOtpExpires = undefined;
      await user.save();

      await logAuditEvent({
        userId: user._id,
        action: "OTP_MAX_ATTEMPTS_EXCEEDED",
        entityType: "User",
        entityId: user._id.toString(),
        req,
      });

      res.status(429).json({
        success: false,
        error: "Maximum verification attempts exceeded. Please request a fresh code.",
      });
      return;
    }

    if (user.emailVerificationOtpExpires.getTime() < Date.now()) {
      user.emailVerificationOtpHash = undefined;
      user.emailVerificationOtpExpires = undefined;
      user.emailVerificationAttempts = 0;
      await user.save();

      res.status(400).json({
        success: false,
        error: "Verification code has expired. Please request a new code.",
      });
      return;
    }

    const submittedHash = hashToken(`${cleanEmail}:${otp.toString().trim()}`);
    const expectedBuf = Buffer.from(user.emailVerificationOtpHash, "hex");
    const submittedBuf = Buffer.from(submittedHash, "hex");
    const hashesMatch =
      expectedBuf.length === submittedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, submittedBuf);

    if (!hashesMatch) {
      const nextAttempts = (user.emailVerificationAttempts || 0) + 1;
      user.emailVerificationAttempts = nextAttempts;
      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        user.emailVerificationOtpHash = undefined;
        user.emailVerificationOtpExpires = undefined;
      }
      await user.save();

      await logAuditEvent({
        userId: user._id,
        action: "OTP_VERIFICATION_FAILED",
        entityType: "User",
        entityId: user._id.toString(),
        changes: { attempts: nextAttempts },
        req,
      });

      res.status(nextAttempts >= MAX_OTP_ATTEMPTS ? 429 : 400).json({
        success: false,
        error:
          nextAttempts >= MAX_OTP_ATTEMPTS
            ? "Maximum verification attempts reached. Please request a new code."
            : "Invalid verification code. Please check your inbox and try again.",
      });
      return;
    }

    // Consume OTP so it can never be replayed
    user.isEmailVerified = true;
    user.emailVerificationOtpHash = undefined;
    user.emailVerificationOtpExpires = undefined;
    user.emailVerificationAttempts = 0;
    await user.save();

    const token = signToken(user._id.toString(), user.role);
    setAuthCookie(res, token);

    await logAuditEvent({
      userId: user._id,
      action: "USER_EMAIL_VERIFIED",
      entityType: "User",
      entityId: user._id.toString(),
      req,
    });

    res.status(200).json({
      success: true,
      message: "Email verified successfully. Welcome to RAVO.",
      token,
      user: toSafeUserDto(user),
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Verification service temporarily unavailable. Please try again.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function resendOtp(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ success: false, error: "Please provide your email address." });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select("+lastOtpSentAt");

    if (!user) {
      res.status(404).json({
        success: false,
        error: "No account record found matching this email address.",
      });
      return;
    }

    if (user.isEmailVerified) {
      res.status(400).json({
        success: false,
        error: "This account is already verified. Please sign in directly.",
      });
      return;
    }

    if (user.lastOtpSentAt) {
      const elapsed = Date.now() - user.lastOtpSentAt.getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
        res.status(429).json({
          success: false,
          retryAfterSeconds: waitSeconds,
          error: `Please wait ${waitSeconds} seconds before requesting a new verification code.`,
        });
        return;
      }
    }

    const otp = generateSecureOtp();
    user.emailVerificationOtpHash = hashToken(`${cleanEmail}:${otp}`);
    user.emailVerificationOtpExpires = new Date(Date.now() + OTP_TTL_MS);
    user.emailVerificationAttempts = 0;
    user.lastOtpSentAt = new Date();
    await user.save();

    await emailService.sendRegistrationOtp({
      email: cleanEmail,
      fullName: user.fullName,
      otp,
    });

    res.status(200).json({
      success: true,
      message: `A fresh 6-digit verification code has been dispatched to ${cleanEmail}.`,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to dispatch verification code. Please try again shortly.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: "Please provide both your registered email address and password.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select(
      "+passwordHash +lastOtpSentAt"
    );
    if (!user) {
      res.status(401).json({
        success: false,
        error: "Invalid email address or password.",
      });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await logAuditEvent({
        userId: user._id,
        action: "LOGIN_FAILED_BAD_PASSWORD",
        entityType: "User",
        entityId: user._id.toString(),
        req,
      });
      res.status(401).json({
        success: false,
        error: "Invalid email address or password.",
      });
      return;
    }

    if (user.isEmailVerified === false) {
      const canIssue =
        !user.lastOtpSentAt ||
        Date.now() - user.lastOtpSentAt.getTime() >= OTP_RESEND_COOLDOWN_MS;

      if (canIssue) {
        const otp = generateSecureOtp();
        user.emailVerificationOtpHash = hashToken(`${cleanEmail}:${otp}`);
        user.emailVerificationOtpExpires = new Date(Date.now() + OTP_TTL_MS);
        user.emailVerificationAttempts = 0;
        user.lastOtpSentAt = new Date();
        await user.save();

        await emailService.sendRegistrationOtp({
          email: cleanEmail,
          fullName: user.fullName,
          otp,
        });
      }

      res.status(403).json({
        success: false,
        requiresOtp: true,
        email: cleanEmail,
        error: "Your email address requires verification before signing in. Please enter your 6-digit code.",
      });
      return;
    }

    const token = signToken(user._id.toString(), user.role);
    setAuthCookie(res, token);

    await logAuditEvent({
      userId: user._id,
      action: "USER_LOGIN",
      entityType: "User",
      entityId: user._id.toString(),
      req,
    });

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: toSafeUserDto(user),
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Authentication service unavailable.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const genericMessage =
    "If a verified account matches that email, password reset instructions have been dispatched.";

  try {
    const cleanEmail = String(req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user || !user.isEmailVerified) {
      res.status(200).json({ success: true, message: genericMessage });
      return;
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    user.passwordResetTokenHash = hashToken(`${cleanEmail}:${rawToken}`);
    user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    const frontendUrl =
      process.env.CORS_ORIGIN?.split(",")[0]?.trim() ||
      (isProductionEnv() ? "https://project-darbaar.vercel.app" : "http://localhost:3000");

    const resetUrl = `${frontendUrl}/login?resetToken=${encodeURIComponent(
      rawToken
    )}&email=${encodeURIComponent(cleanEmail)}`;

    await emailService.sendPasswordResetEmail({
      email: cleanEmail,
      fullName: user.fullName,
      resetUrl,
    });

    await logAuditEvent({
      userId: user._id,
      action: "PASSWORD_RESET_REQUESTED",
      entityType: "User",
      entityId: user._id.toString(),
      req,
    });

    res.status(200).json({ success: true, message: genericMessage });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to process password reset request right now.",
    });
  }
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  try {
    const cleanEmail = String(req.body.email || "").trim().toLowerCase();
    const rawToken = String(req.body.token || "").trim();
    const newPassword = String(req.body.password || "");

    const user = await User.findOne({ email: cleanEmail }).select(
      "+passwordResetTokenHash +passwordResetExpires +passwordHash"
    );

    if (!user || !user.passwordResetTokenHash || !user.passwordResetExpires) {
      res.status(400).json({
        success: false,
        error: "Invalid or expired password reset token.",
      });
      return;
    }

    if (user.passwordResetExpires.getTime() < Date.now()) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      res.status(400).json({
        success: false,
        error: "Password reset link has expired. Please request a new one.",
      });
      return;
    }

    const expectedBuf = Buffer.from(user.passwordResetTokenHash, "hex");
    const submittedBuf = Buffer.from(hashToken(`${cleanEmail}:${rawToken}`), "hex");
    const match =
      expectedBuf.length === submittedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, submittedBuf);

    if (!match) {
      res.status(400).json({
        success: false,
        error: "Invalid or expired password reset token.",
      });
      return;
    }

    const salt = await bcrypt.genSalt(BCRYPT_SALT_ROUNDS);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = new Date();
    await user.save();

    res.clearCookie("ravo_token");
    res.clearCookie("darbaar_token");

    await logAuditEvent({
      userId: user._id,
      action: "PASSWORD_RESET_COMPLETED",
      entityType: "User",
      entityId: user._id.toString(),
      req,
    });

    res.status(200).json({
      success: true,
      message: "Password updated cleanly. Please sign in with your new credentials.",
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to complete password reset right now.",
    });
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie("ravo_token");
  res.clearCookie("darbaar_token");
  res.status(200).json({
    success: true,
    message: "Session concluded discreetly.",
  });
}

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: "Unauthenticated" });
    return;
  }
  res.status(200).json({
    success: true,
    user: toSafeUserDto(req.user),
  });
}

export async function updateMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ success: false, error: "Account not found." });
      return;
    }

    const { fullName, phone, country, preferredCurrency, preferredSalon } = req.body;
    if (fullName !== undefined) user.fullName = fullName;
    if (phone !== undefined) user.phone = phone;
    if (country !== undefined) user.country = country;
    if (preferredCurrency !== undefined) user.preferredCurrency = preferredCurrency;
    if (preferredSalon !== undefined) user.preferredSalon = preferredSalon;

    await user.save();

    await logAuditEvent({
      userId: user._id,
      action: "USER_PROFILE_UPDATED",
      entityType: "User",
      entityId: user._id.toString(),
      req,
      changes: {
        updatedFields: Object.keys(req.body),
      },
    });

    res.status(200).json({
      success: true,
      message: "Profile updated.",
      user: toSafeUserDto(user),
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to update profile settings.",
    });
  }
}
