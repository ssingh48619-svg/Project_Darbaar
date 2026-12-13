import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User, IUser } from "../models/User";
import { getJwtSecret } from "../config/env";

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && (req.cookies.ravo_token || req.cookies.darbaar_token)) {
      token = req.cookies.ravo_token || req.cookies.darbaar_token;
    }

    if (!token) {
      res.status(401).json({
        success: false,
        error: "Authentication required. Please present valid RAVO credentials.",
      });
      return;
    }

    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as {
      id: string;
      role: string;
      iat?: number;
    };

    const user = await User.findById(decoded.id).select(
      "-passwordHash -emailVerificationOtpHash -passwordResetTokenHash"
    );
    if (!user) {
      res.status(401).json({
        success: false,
        error: "The account associated with this session no longer exists.",
      });
      return;
    }

    // Invalidate JWT tokens issued prior to a password change or reset
    if (user.passwordChangedAt && decoded.iat) {
      const changedAtSeconds = Math.floor(user.passwordChangedAt.getTime() / 1000);
      if (decoded.iat < changedAtSeconds) {
        res.status(401).json({
          success: false,
          error: "Session expired after password update. Please sign in again.",
        });
        return;
      }
    }

    req.user = user;
    next();
  } catch (err: any) {
    res.status(401).json({
      success: false,
      error: "Invalid or expired authorization token.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function optionalAuthenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && (req.cookies.ravo_token || req.cookies.darbaar_token)) {
      token = req.cookies.ravo_token || req.cookies.darbaar_token;
    }
    if (!token) return next();

    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as { id: string; iat?: number };
    const user = await User.findById(decoded.id).select(
      "-passwordHash -emailVerificationOtpHash -passwordResetTokenHash"
    );
    if (user) {
      if (
        !user.passwordChangedAt ||
        !decoded.iat ||
        decoded.iat >= Math.floor(user.passwordChangedAt.getTime() / 1000)
      ) {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional token on public routes
  }
  next();
}

export function requireRoles(...roles: Array<"client" | "dealer" | "advisor" | "admin">) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: "Access restricted. Insufficient privileges for this action.",
      });
      return;
    }
    next();
  };
}

export function authorize(...roles: Array<"client" | "dealer" | "advisor" | "admin">) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: "Access restricted. Insufficient privileges for this action.",
      });
      return;
    }

    if ((req.user.role === "dealer" || req.user.role === "client") && !req.user.isKycVerified) {
      res.status(403).json({
        success: false,
        error: "Publishing privileges withheld. Explicit KYC accreditation is required.",
      });
      return;
    }

    next();
  };
}
