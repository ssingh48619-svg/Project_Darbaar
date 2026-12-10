import { Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth";
import { Asset } from "../models/Asset";
import { Enquiry } from "../models/Enquiry";
import { AdvisoryRequest } from "../models/AdvisoryRequest";
import { User } from "../models/User";
import { AuditLog } from "../models/AuditLog";
import { logAuditEvent } from "../services/audit.service";

export async function getOverviewStats(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const [totalAssets, totalEnquiries, pendingEnquiries, totalAdvisories, totalUsers, auditLogs] =
      await Promise.all([
        Asset.countDocuments(),
        Enquiry.countDocuments(),
        Enquiry.countDocuments({ status: "pending" }),
        AdvisoryRequest.countDocuments(),
        User.countDocuments(),
        AuditLog.find()
          .sort({ timestamp: -1 })
          .limit(20)
          .populate("userId", "fullName email role"),
      ]);

    // Aggregate total indicative catalogued asset value directly from valuationMinUSD / valuationMaxUSD
    const valuationAggregation = await Asset.aggregate([
      {
        $group: {
          _id: null,
          totalMin: { $sum: { $ifNull: ["$valuationMinUSD", 0] } },
          totalMax: { $sum: { $ifNull: ["$valuationMaxUSD", 0] } },
        },
      },
    ]);

    const agg = valuationAggregation[0];
    const aum =
      agg && (agg.totalMin > 0 || agg.totalMax > 0)
        ? Math.round((agg.totalMin + agg.totalMax) / 2)
        : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalAssets,
        totalEnquiries,
        pendingEnquiries,
        totalAdvisories,
        totalUsers,
        assetsUnderManagementUSD: aum,
        valuationBasis: "Midpoint of indicative USD valuation ranges across catalogued assets",
      },
      recentAuditLogs: auditLogs,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to compile curatorial directorate intelligence.",
    });
  }
}

export async function getUsers(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const users = await User.find()
      .select("-passwordHash -emailVerificationOtpHash -passwordResetTokenHash")
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to retrieve collector registry.",
    });
  }
}

export async function getAuditLogs(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const limitParam = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const pageParam = Math.max(Number(req.query.page) || 1, 1);
    const skip = (pageParam - 1) * limitParam;

    const [logs, total] = await Promise.all([
      AuditLog.find()
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limitParam)
        .populate("userId", "fullName email role"),
      AuditLog.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageParam,
      count: logs.length,
      auditLogs: logs,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to retrieve audit log history.",
    });
  }
}

export async function updateUserPermissions(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        error: "Invalid user identifier.",
      });
      return;
    }

    const { role, isKycVerified } = req.body;

    const user = await User.findById(id);
    if (!user) {
      res.status(404).json({
        success: false,
        error: "Collector or curator profile not found in DARBAAR registry.",
      });
      return;
    }

    if (req.user?._id?.toString() === user._id.toString() && role && role !== "admin") {
      res.status(400).json({
        success: false,
        error: "Administrators cannot revoke their own administrative role.",
      });
      return;
    }

    if (user.role === "admin" && role && role !== "admin") {
      const remainingAdmins = await User.countDocuments({ role: "admin", _id: { $ne: user._id } });
      if (remainingAdmins === 0) {
        res.status(400).json({
          success: false,
          error: "At least one active administrator account must remain in the system.",
        });
        return;
      }
    }

    const previousRole = user.role;
    const previousKyc = user.isKycVerified;

    if (role !== undefined) {
      user.role = role;
    }
    if (isKycVerified !== undefined) {
      user.isKycVerified = Boolean(isKycVerified);
    }

    await user.save();

    await logAuditEvent({
      userId: req.user?._id,
      action: "CURATOR_PERMISSIONS_UPDATED",
      entityType: "User",
      entityId: user._id.toString(),
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: {
        previousRole,
        role: user.role,
        previousKyc,
        isKycVerified: user.isKycVerified,
      },
    });

    const hasPublishingRights =
      user.role === "admin" ||
      user.role === "advisor" ||
      (user.role === "dealer" && user.isKycVerified);

    res.status(200).json({
      success: true,
      message: `Permissions updated successfully for ${user.fullName}. Publishing rights: ${
        hasPublishingRights ? "ACTIVE" : "RESTRICTED"
      }`,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isKycVerified: user.isKycVerified,
        hasPublishingRights,
      },
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Failed to update curator permissions.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

