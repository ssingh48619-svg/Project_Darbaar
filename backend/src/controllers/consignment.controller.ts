import crypto from "crypto";
import { Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth";
import { Consignment, ConsignmentStatusType } from "../models/Consignment";
import { SecureDocument } from "../models/SecureDocument";
import { Asset } from "../models/Asset";
import { Valuation } from "../models/Valuation";
import { validateConsignmentTransition } from "../utils/consignmentLifecycle";
import { logAuditEvent } from "../services/audit.service";
import { emailService } from "../services/email.service";

const CATEGORY_LABELS: Record<string, string> = {
  "fine-art": "Fine Art & Miniatures",
  timepieces: "Haute Horlogerie",
  collectibles: "Heritage Collectibles",
  "private-sales": "Private Treaty Holdings",
};

function generateConsignmentReference(): string {
  return `DAR-CON-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function verifyOwnedDocuments(
  documentIds: string[] | undefined,
  sellerId: string
): Promise<{ valid: boolean; error?: string }> {
  if (!documentIds || documentIds.length === 0) return { valid: true };
  const docs = await SecureDocument.find({
    _id: { $in: documentIds },
    isDeleted: false,
  }).select("ownerId");

  if (docs.length !== documentIds.length) {
    return { valid: false, error: "One or more attached document references do not exist." };
  }

  const unauthorized = docs.some((d) => d.ownerId.toString() !== sellerId);
  if (unauthorized) {
    return {
      valid: false,
      error: "Cannot link documents belonging to another client account.",
    };
  }
  return { valid: true };
}

export async function createConsignment(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const body = req.body;
    const sellerIdStr = req.user._id.toString();

    // Idempotency / duplicate submission prevention by submissionToken
    if (body.submissionToken) {
      const existingByToken = await Consignment.findOne({
        sellerId: req.user._id,
        submissionToken: body.submissionToken,
      });
      if (existingByToken) {
        res.status(200).json({
          success: true,
          duplicatePrevented: true,
          message: "Existing consignment submission returned safely.",
          consignment: existingByToken,
        });
        return;
      }
    }

    // Recent identical title+maker submission protection within 2 minutes
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentDup = await Consignment.findOne({
      sellerId: req.user._id,
      assetTitle: body.assetTitle,
      makerOrArtist: body.makerOrArtist,
      createdAt: { $gte: twoMinutesAgo },
      status: { $ne: "Withdrawn" },
    });
    if (recentDup) {
      res.status(409).json({
        success: false,
        error:
          "A matching consignment submission was just recorded. Please inspect your existing record in My Consignments.",
        existingConsignmentId: recentDup._id,
        referenceNumber: recentDup.referenceNumber,
      });
      return;
    }

    const allDocIds = [
      ...(body.photoDocumentIds || []),
      ...(body.supportingDocumentIds || []),
    ];
    const docCheck = await verifyOwnedDocuments(allDocIds, sellerIdStr);
    if (!docCheck.valid) {
      res.status(403).json({ success: false, error: docCheck.error });
      return;
    }

    const initialStatus: ConsignmentStatusType = body.submitImmediately ? "Submitted" : "Draft";
    const referenceNumber = generateConsignmentReference();

    const consignment = await Consignment.create({
      referenceNumber,
      sellerId: req.user._id,
      submissionToken: body.submissionToken,
      assetTitle: body.assetTitle,
      category: body.category,
      makerOrArtist: body.makerOrArtist,
      description: body.description,
      acquisitionDate: body.acquisitionDate,
      sellerEstimatedValue: {
        amount: body.estimatedValue,
        currency: body.currency || "USD",
        note: "Seller-provided estimate only. This figure is not an approved valuation or professional appraisal.",
      },
      condition: body.condition,
      provenanceSummary: body.provenanceSummary,
      ownershipDeclared: Boolean(body.ownershipDeclared),
      ownershipDeclarationText:
        body.ownershipDeclarationText ||
        "I confirm lawful ownership or authority to consign this property.",
      preferredContact: body.preferredContact,
      preferredLocation: body.preferredLocation || "Mumbai",
      photoDocumentIds: body.photoDocumentIds || [],
      supportingDocumentIds: body.supportingDocumentIds || [],
      status: initialStatus,
      submittedAt: body.submitImmediately ? new Date() : undefined,
      statusHistory: [
        {
          previousStatus: null,
          newStatus: initialStatus,
          actorId: req.user._id,
          actorRole: req.user.role,
          note: body.submitImmediately
            ? "Consignment submitted by seller for preliminary review."
            : "Draft consignment saved.",
          timestamp: new Date(),
        },
      ],
    });

    if (allDocIds.length > 0) {
      await SecureDocument.updateMany(
        { _id: { $in: allDocIds }, ownerId: req.user._id },
        { $set: { consignmentId: consignment._id } }
      );
    }

    await logAuditEvent({
      userId: req.user._id,
      action: body.submitImmediately ? "CONSIGNMENT_SUBMITTED" : "CONSIGNMENT_DRAFT_SAVED",
      entityType: "Consignment",
      entityId: consignment._id.toString(),
      req,
      changes: {
        referenceNumber,
        category: consignment.category,
        status: initialStatus,
      },
    });

    let notificationSent = false;
    if (body.submitImmediately) {
      notificationSent = await emailService.sendConsignmentSubmitted({
        email: consignment.preferredContact.email,
        fullName: consignment.preferredContact.fullName,
        assetTitle: consignment.assetTitle,
        referenceNumber: consignment.referenceNumber,
        estimatedValue: consignment.sellerEstimatedValue.amount,
        currency: consignment.sellerEstimatedValue.currency,
      });
    }

    res.status(201).json({
      success: true,
      message: body.submitImmediately
        ? "Consignment submitted for preliminary review. Submission does not guarantee acceptance or sale."
        : "Consignment draft saved.",
      notificationSent,
      consignment,
    });
  } catch (err: any) {
    console.error("[DARBAAR Create Consignment Error]:", err?.message || err);
    res.status(500).json({
      success: false,
      error: "Unable to create consignment record.",
    });
  }
}

export async function getMyConsignments(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { sellerId: req.user._id };
    if (typeof req.query.status === "string" && req.query.status.trim()) {
      filter.status = req.query.status.trim();
    }

    const [consignments, total] = await Promise.all([
      Consignment.find(filter)
        .populate("linkedValuationId")
        .populate({
          path: "photoDocumentIds",
          match: { isDeleted: false },
          select: "documentKey documentType originalFilename mimeType sizeBytes createdAt",
        })
        .populate({
          path: "supportingDocumentIds",
          match: { isDeleted: false },
          select: "documentKey documentType originalFilename mimeType sizeBytes createdAt",
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Consignment.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      limit,
      count: consignments.length,
      consignments,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to retrieve your consignment records.",
    });
  }
}

export async function getConsignmentById(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, error: "Invalid consignment identifier." });
      return;
    }

    const consignment = await Consignment.findById(id)
      .populate("sellerId", "fullName email role")
      .populate("linkedValuationId")
      .populate({
        path: "photoDocumentIds",
        match: { isDeleted: false },
        select: "documentKey documentType originalFilename mimeType sizeBytes createdAt",
      })
      .populate({
        path: "supportingDocumentIds",
        match: { isDeleted: false },
        select: "documentKey documentType originalFilename mimeType sizeBytes createdAt",
      });

    if (!consignment) {
      res.status(404).json({ success: false, error: "Consignment not found." });
      return;
    }

    const sellerObjId =
      typeof consignment.sellerId === "object" && (consignment.sellerId as any)._id
        ? (consignment.sellerId as any)._id.toString()
        : consignment.sellerId.toString();

    const isOwner = sellerObjId === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    const isScopedAdvisor =
      req.user.role === "advisor" &&
      (!consignment.assignedAdvisorId ||
        consignment.assignedAdvisorId.toString() === req.user._id.toString());

    if (!isOwner && !isAdmin && !isScopedAdvisor) {
      res.status(403).json({
        success: false,
        error: "Access denied. You are not authorized to view this consignment.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      consignment,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to load consignment record.",
    });
  }
}

export async function updateConsignmentDraft(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, error: "Invalid consignment identifier." });
      return;
    }

    const consignment = await Consignment.findById(id);
    if (!consignment) {
      res.status(404).json({ success: false, error: "Consignment not found." });
      return;
    }

    const isOwner = consignment.sellerId.toString() === req.user._id.toString();
    const isStaff = req.user.role === "admin" || req.user.role === "advisor";
    if (!isOwner && !isStaff) {
      res.status(403).json({ success: false, error: "Access denied." });
      return;
    }

    if (
      isOwner &&
      req.user.role !== "admin" &&
      !["Draft", "Documentation Required"].includes(consignment.status)
    ) {
      res.status(400).json({
        success: false,
        error: `Consignments in "${consignment.status}" status cannot be edited directly by the seller.`,
      });
      return;
    }

    const body = req.body;
    const allDocIds = [
      ...(body.photoDocumentIds || []),
      ...(body.supportingDocumentIds || []),
    ];
    if (allDocIds.length > 0) {
      const check = await verifyOwnedDocuments(allDocIds, consignment.sellerId.toString());
      if (!check.valid) {
        res.status(403).json({ success: false, error: check.error });
        return;
      }
    }

    if (body.assetTitle !== undefined) consignment.assetTitle = body.assetTitle;
    if (body.category !== undefined) consignment.category = body.category;
    if (body.makerOrArtist !== undefined) consignment.makerOrArtist = body.makerOrArtist;
    if (body.description !== undefined) consignment.description = body.description;
    if (body.acquisitionDate !== undefined) consignment.acquisitionDate = body.acquisitionDate;
    if (body.estimatedValue !== undefined) {
      consignment.sellerEstimatedValue.amount = body.estimatedValue;
    }
    if (body.currency !== undefined) {
      consignment.sellerEstimatedValue.currency = body.currency;
    }
    if (body.condition !== undefined) consignment.condition = body.condition;
    if (body.provenanceSummary !== undefined) consignment.provenanceSummary = body.provenanceSummary;
    if (body.ownershipDeclared !== undefined) consignment.ownershipDeclared = body.ownershipDeclared;
    if (body.ownershipDeclarationText !== undefined) {
      consignment.ownershipDeclarationText = body.ownershipDeclarationText;
    }
    if (body.preferredContact !== undefined) consignment.preferredContact = body.preferredContact;
    if (body.preferredLocation !== undefined) consignment.preferredLocation = body.preferredLocation;
    if (body.photoDocumentIds !== undefined) consignment.photoDocumentIds = body.photoDocumentIds;
    if (body.supportingDocumentIds !== undefined) {
      consignment.supportingDocumentIds = body.supportingDocumentIds;
    }

    await consignment.save();

    if (allDocIds.length > 0) {
      await SecureDocument.updateMany(
        { _id: { $in: allDocIds }, ownerId: consignment.sellerId },
        { $set: { consignmentId: consignment._id } }
      );
    }

    await logAuditEvent({
      userId: req.user._id,
      action: "CONSIGNMENT_UPDATED",
      entityType: "Consignment",
      entityId: consignment._id.toString(),
      req,
      changes: { status: consignment.status },
    });

    res.status(200).json({
      success: true,
      message: "Consignment record updated.",
      consignment,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to update consignment record.",
    });
  }
}

export async function submitDraftConsignment(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, error: "Invalid consignment identifier." });
      return;
    }

    const consignment = await Consignment.findById(id);
    if (!consignment) {
      res.status(404).json({ success: false, error: "Consignment not found." });
      return;
    }

    const isOwner = consignment.sellerId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      res.status(403).json({ success: false, error: "Access denied." });
      return;
    }

    if (!consignment.ownershipDeclared) {
      res.status(400).json({
        success: false,
        error: "Ownership declaration must be confirmed before submission.",
      });
      return;
    }

    const validation = validateConsignmentTransition({
      fromStatus: consignment.status,
      toStatus: "Submitted",
      actorRole: req.user.role,
      isOwner,
    });
    if (!validation.allowed) {
      res.status(400).json({ success: false, error: validation.reason });
      return;
    }

    const updated = await Consignment.findOneAndUpdate(
      { _id: consignment._id, status: consignment.status },
      {
        $set: { status: "Submitted", submittedAt: new Date() },
        $push: {
          statusHistory: {
            previousStatus: consignment.status,
            newStatus: "Submitted",
            actorId: req.user._id,
            actorRole: req.user.role,
            note: "Draft submitted by seller for preliminary review.",
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!updated) {
      res.status(409).json({
        success: false,
        error: "Consignment status changed concurrently. Please refresh and retry.",
      });
      return;
    }

    await logAuditEvent({
      userId: req.user._id,
      action: "CONSIGNMENT_SUBMITTED",
      entityType: "Consignment",
      entityId: updated._id.toString(),
      req,
      changes: { referenceNumber: updated.referenceNumber, status: "Submitted" },
    });

    const notificationSent = await emailService.sendConsignmentSubmitted({
      email: updated.preferredContact.email,
      fullName: updated.preferredContact.fullName,
      assetTitle: updated.assetTitle,
      referenceNumber: updated.referenceNumber,
      estimatedValue: updated.sellerEstimatedValue.amount,
      currency: updated.sellerEstimatedValue.currency,
    });

    res.status(200).json({
      success: true,
      message: "Consignment submitted for preliminary review.",
      notificationSent,
      consignment: updated,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to submit consignment draft.",
    });
  }
}

export async function transitionConsignmentStatus(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const id = String(req.params.id || "").trim();
    const { status: nextStatus, note, reason, assignedAdvisorId } = req.body as {
      status: ConsignmentStatusType;
      note?: string;
      reason?: string;
      assignedAdvisorId?: string;
    };

    const consignment = await Consignment.findById(id);
    if (!consignment) {
      res.status(404).json({ success: false, error: "Consignment not found." });
      return;
    }

    const isOwner = consignment.sellerId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin" && req.user.role !== "advisor") {
      res.status(403).json({ success: false, error: "Access denied." });
      return;
    }

    if (
      req.user.role === "advisor" &&
      !isOwner &&
      consignment.assignedAdvisorId &&
      consignment.assignedAdvisorId.toString() !== req.user._id.toString()
    ) {
      res.status(403).json({
        success: false,
        error: "This consignment is assigned to another advisor.",
      });
      return;
    }

    const validation = validateConsignmentTransition({
      fromStatus: consignment.status,
      toStatus: nextStatus,
      actorRole: req.user.role,
      isOwner,
    });

    if (!validation.allowed) {
      res.status(403).json({
        success: false,
        error: validation.reason,
      });
      return;
    }

    const previousStatus = consignment.status;
    const setFields: Record<string, unknown> = { status: nextStatus };

    if (nextStatus === "Rejected" && (reason || note)) {
      setFields.rejectedReason = reason || note;
    }
    if (nextStatus === "Withdrawn" && (reason || note)) {
      setFields.withdrawnReason = reason || note;
    }
    if (assignedAdvisorId && req.user.role === "admin") {
      setFields.assignedAdvisorId = assignedAdvisorId;
    }
    if (nextStatus === "Under Review" && isOwner) {
      // Mark open documentation requests resolved when seller resubmits
      setFields.documentationRequests = consignment.documentationRequests.map((dr) => ({
        requestedBy: dr.requestedBy,
        requestedByRole: dr.requestedByRole,
        message: dr.message,
        status: "resolved",
        requestedAt: dr.requestedAt,
        resolvedAt: dr.resolvedAt || new Date(),
      }));
    }

    if (nextStatus === "Listed") {
      if (
        consignment.approvedValuation?.min === undefined ||
        consignment.approvedValuation?.max === undefined
      ) {
        res.status(400).json({
          success: false,
          error: "A preliminary valuation proposal is required before listing a consignment.",
        });
        return;
      }
      if (consignment.approvedValuation?.sellerDecision === "declined") {
        res.status(400).json({
          success: false,
          error: "Cannot list a consignment whose valuation proposal was declined by the seller.",
        });
        return;
      }
    }

    const updated = await Consignment.findOneAndUpdate(
      { _id: consignment._id, status: previousStatus },
      {
        $set: setFields,
        $push: {
          statusHistory: {
            previousStatus,
            newStatus: nextStatus,
            actorId: req.user._id,
            actorRole: req.user.role,
            note: note || reason || `Transitioned to ${nextStatus}.`,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!updated) {
      res.status(409).json({
        success: false,
        error: "Concurrent status transition detected. Please reload the consignment.",
      });
      return;
    }

    // Create/link genuine catalogue Asset AFTER atomic status transition succeeds
    if (nextStatus === "Listed" && !updated.linkedAssetId) {
      const slugBase = updated.assetTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);
      const uniqueSlug = `${slugBase || "consignment"}-${updated.referenceNumber.toLowerCase()}`;

      const approvedMin = updated.approvedValuation?.min ?? 0;
      const approvedMax = updated.approvedValuation?.max ?? 0;

      const createdAsset = await Asset.create({
        title: updated.assetTitle,
        slug: uniqueSlug,
        makerOrArtist: updated.makerOrArtist,
        year: updated.acquisitionDate || "Date Undisclosed",
        category: updated.category,
        categoryLabel: CATEGORY_LABELS[updated.category] || "Curated Archive",
        referenceNumber: updated.referenceNumber,
        dimensionsOrSpecs: "Consigned asset specifications recorded during review",
        conditionSummary: updated.condition,
        provenanceSummary: updated.provenanceSummary,
        provenanceStatus: "Pending Verification",
        verificationStatus: "Seller Documentation",
        valuationMinUSD: approvedMin,
        valuationMaxUSD: approvedMax,
        isFeatured: false,
        isPrivateSale: updated.category === "private-sales",
        isDemonstration: false,
        image: "/images/editorial/udaipur-palace.jpg",
        galleryImages: [],
        summary: updated.description.slice(0, 280),
        historicalContext: updated.provenanceSummary,
        specimenDetails: {
          conditionScorecard: {
            overallGrade: "Preliminary Review Pending",
            preservationScore: 0,
            caseOrSupport: updated.condition,
            dialOrSurface: "Independent inspection pending",
            movementOrStructure: "Independent inspection pending",
            originalityRating: "Verification status: Not yet established.",
            inspectionLocation: "Not yet established",
          },
          provenanceTimeline: [],
          independentInspector: "Not yet assigned",
          inspectionDate: "Pending",
          dossierReference: updated.referenceNumber,
          availableReports: [],
        },
        createdBy: updated.sellerId,
        consignmentId: updated._id,
      });
      updated.linkedAssetId = createdAsset._id as any;
      await updated.save();
    }

    await logAuditEvent({
      userId: req.user._id,
      action: "CONSIGNMENT_STATUS_UPDATED",
      entityType: "Consignment",
      entityId: updated._id.toString(),
      req,
      changes: {
        referenceNumber: updated.referenceNumber,
        previousStatus,
        newStatus: nextStatus,
        note: note || reason,
      },
    });

    const notificationSent = await emailService.sendConsignmentStatusUpdated({
      email: updated.preferredContact.email,
      fullName: updated.preferredContact.fullName,
      assetTitle: updated.assetTitle,
      referenceNumber: updated.referenceNumber,
      previousStatus,
      newStatus: nextStatus,
      note: note || reason,
    });

    res.status(200).json({
      success: true,
      message: `Consignment transitioned from ${previousStatus} to ${nextStatus}.`,
      notificationSent,
      consignment: updated,
    });
  } catch (err: any) {
    console.error("[DARBAAR Status Transition Error]:", err?.message || err);
    res.status(500).json({
      success: false,
      error: "Unable to transition consignment status.",
    });
  }
}

export async function requestAdditionalDocumentation(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user || (req.user.role !== "admin" && req.user.role !== "advisor")) {
      res.status(403).json({
        success: false,
        error: "Only authorized advisors or administrators may request additional documentation.",
      });
      return;
    }

    const id = String(req.params.id || "").trim();
    const { message, moveToDocumentationRequired } = req.body;

    const consignment = await Consignment.findById(id);
    if (!consignment) {
      res.status(404).json({ success: false, error: "Consignment not found." });
      return;
    }

    if (
      req.user.role === "advisor" &&
      consignment.assignedAdvisorId &&
      consignment.assignedAdvisorId.toString() !== req.user._id.toString()
    ) {
      res.status(403).json({
        success: false,
        error: "This consignment is assigned to another advisor.",
      });
      return;
    }

    const previousStatus = consignment.status;
    let targetStatus = previousStatus;

    if (moveToDocumentationRequired && previousStatus !== "Documentation Required") {
      const check = validateConsignmentTransition({
        fromStatus: previousStatus,
        toStatus: "Documentation Required",
        actorRole: req.user.role,
        isOwner: false,
      });
      if (!check.allowed) {
        res.status(400).json({ success: false, error: check.reason });
        return;
      }
      targetStatus = "Documentation Required";
    }

    consignment.documentationRequests.push({
      requestedBy: req.user._id as any,
      requestedByRole: req.user.role,
      message,
      status: "open",
      requestedAt: new Date(),
    });

    if (targetStatus !== previousStatus) {
      consignment.status = targetStatus;
      consignment.statusHistory.push({
        previousStatus,
        newStatus: targetStatus,
        actorId: req.user._id as any,
        actorRole: req.user.role,
        note: `Documentation requested: ${message}`,
        timestamp: new Date(),
      });
    }

    await consignment.save();

    await logAuditEvent({
      userId: req.user._id,
      action: "CONSIGNMENT_DOCUMENTATION_REQUESTED",
      entityType: "Consignment",
      entityId: consignment._id.toString(),
      req,
      changes: {
        referenceNumber: consignment.referenceNumber,
        previousStatus,
        newStatus: consignment.status,
      },
    });

    const notificationSent = await emailService.sendDocumentationRequested({
      email: consignment.preferredContact.email,
      fullName: consignment.preferredContact.fullName,
      assetTitle: consignment.assetTitle,
      referenceNumber: consignment.referenceNumber,
      message,
    });

    res.status(200).json({
      success: true,
      message: "Documentation request recorded.",
      notificationSent,
      consignment,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to record documentation request.",
    });
  }
}

export async function listAllConsignmentsAdmin(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user || (req.user.role !== "admin" && req.user.role !== "advisor")) {
      res.status(403).json({ success: false, error: "Authorized advisory or admin role required." });
      return;
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === "string" && req.query.status.trim() && req.query.status !== "all") {
      filter.status = req.query.status.trim();
    }
    if (
      typeof req.query.category === "string" &&
      req.query.category.trim() &&
      req.query.category !== "all"
    ) {
      filter.category = req.query.category.trim();
    }
    if (req.user.role === "advisor") {
      filter.$or = [
        { assignedAdvisorId: req.user._id },
        { assignedAdvisorId: { $exists: false } },
        { assignedAdvisorId: null },
      ];
    }
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const rx = new RegExp(escapeRegex(req.query.search.trim()), "i");
      const searchClauses = [{ assetTitle: rx }, { makerOrArtist: rx }, { referenceNumber: rx }];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchClauses }];
        delete filter.$or;
      } else {
        filter.$or = searchClauses;
      }
    }

    const [consignments, total] = await Promise.all([
      Consignment.find(filter)
        .populate("sellerId", "fullName email role")
        .populate("linkedValuationId")
        .populate({
          path: "photoDocumentIds",
          match: { isDeleted: false },
          select: "documentKey documentType originalFilename mimeType sizeBytes createdAt",
        })
        .populate({
          path: "supportingDocumentIds",
          match: { isDeleted: false },
          select: "documentKey documentType originalFilename mimeType sizeBytes createdAt",
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Consignment.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      count: consignments.length,
      consignments,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to retrieve consignment submissions.",
    });
  }
}
