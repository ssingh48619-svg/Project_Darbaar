import { Response } from "express";
import mongoose from "mongoose";
import { Enquiry } from "../models/Enquiry";
import { AuthenticatedRequest } from "../middleware/auth";
import { logAuditEvent } from "../services/audit.service";
import { emailService } from "../services/email.service";

export async function createEnquiry(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const {
      assetId,
      assetTitle,
      fullName,
      email,
      phone,
      preferredSalon,
      salonCityPreference,
      inquiryType,
      message,
      confidentialNotes,
      confidentialityAgreed,
    } = req.body;

    const isObjectId = assetId && mongoose.Types.ObjectId.isValid(assetId);

    const newEnquiry = await Enquiry.create({
      assetId: isObjectId ? assetId : undefined,
      assetReference: typeof assetId === "string" ? assetId : undefined,
      assetTitle: assetTitle || undefined,
      userId: req.user?._id,
      fullName,
      email: email.toLowerCase(),
      phone,
      preferredSalon: preferredSalon || salonCityPreference || "Geneva",
      inquiryType: inquiryType || "Acquisition",
      message: message || confidentialNotes || `Inquiry for ${assetTitle || "curated specimen"}`,
      confidentialityAgreed: confidentialityAgreed !== undefined ? confidentialityAgreed : true,
      status: "pending",
    });

    const refNum = newEnquiry._id.toString().slice(-8).toUpperCase();

    await logAuditEvent({
      userId: req.user?._id,
      action: "ENQUIRY_CREATED",
      entityType: "Enquiry",
      entityId: newEnquiry._id.toString(),
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: {
        assetTitle: newEnquiry.assetTitle,
        preferredSalon: newEnquiry.preferredSalon,
        inquiryType: newEnquiry.inquiryType,
        referenceNumber: refNum,
      },
    });

    // Trigger notification email to Directorate when SMTP is configured
    emailService
      .notifyNewEnquiry({
        fullName,
        email,
        phone,
        assetTitle,
        preferredSalon: newEnquiry.preferredSalon,
        inquiryType: newEnquiry.inquiryType,
        message: newEnquiry.message,
        referenceNumber: refNum,
      })
      .catch((e) => console.warn("[Enquiry Alert Error]", e.message));

    // Send customer inquiry confirmation receipt
    emailService
      .sendCustomerEnquiryConfirmation({
        fullName,
        email,
        assetTitle,
        preferredSalon: newEnquiry.preferredSalon,
        referenceNumber: refNum,
      })
      .catch((e) => console.warn("[Customer Confirmation Error]", e.message));

    res.status(201).json({
      success: true,
      message: "Confidential inquiry submitted. A DARBAAR Senior Specialist will contact you discreetly.",
      enquiry: {
        id: newEnquiry._id,
        referenceNumber: refNum,
        inquiryType: newEnquiry.inquiryType,
        status: newEnquiry.status,
        createdAt: newEnquiry.createdAt,
      },
    });
  } catch (err: any) {
    console.error("[Enquiry Create Error]", err?.message || err);
    res.status(500).json({
      success: false,
      error: "Unable to lodge confidential inquiry at this time.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function getMyEnquiries(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required" });
      return;
    }

    const enquiries = await Enquiry.find({
      userId: req.user._id,
    })
      .populate("assetId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to retrieve personal inquiry records.",
    });
  }
}

export async function getAllEnquiries(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { status, salon } = req.query;
    const filter: Record<string, unknown> = {};

    if (typeof status === "string" && status.trim()) filter.status = status.trim();
    if (typeof salon === "string" && salon.trim()) filter.preferredSalon = salon.trim();

    const enquiries = await Enquiry.find(filter)
      .populate("userId", "fullName email")
      .populate("assetId")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Archival inquiry log inaccessible.",
    });
  }
}

export async function updateEnquiryStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, error: "Invalid enquiry identifier." });
      return;
    }

    const { status, internalNotes } = req.body;
    const updateData: Record<string, unknown> = {};
    if (status !== undefined) updateData.status = status;
    if (internalNotes !== undefined) updateData.internalNotes = internalNotes;

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!enquiry) {
      res.status(404).json({ success: false, error: "Enquiry record not found" });
      return;
    }

    await logAuditEvent({
      userId: req.user?._id,
      action: "ENQUIRY_STATUS_UPDATED",
      entityType: "Enquiry",
      entityId: enquiry._id.toString(),
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: updateData,
    });

    let notificationSent = false;
    if (status !== undefined && enquiry.email) {
      const refNum = enquiry._id.toString().slice(-8).toUpperCase();
      notificationSent = await emailService.sendEnquiryStatusUpdated({
        email: enquiry.email,
        fullName: enquiry.fullName,
        assetTitle: enquiry.assetTitle,
        referenceNumber: refNum,
        status: enquiry.status,
      });
    }

    res.status(200).json({
      success: true,
      message: "Enquiry status updated.",
      notificationSent,
      enquiry,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Failed to update inquiry status.",
    });
  }
}
