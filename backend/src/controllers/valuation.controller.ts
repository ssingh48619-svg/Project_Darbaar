import { Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth";
import { Valuation } from "../models/Valuation";
import { Consignment } from "../models/Consignment";
import { User } from "../models/User";
import { logAuditEvent } from "../services/audit.service";
import { emailService } from "../services/email.service";

export async function createValuationProposal(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user || (req.user.role !== "admin" && req.user.role !== "advisor")) {
      res.status(403).json({
        success: false,
        error: "Only authorized advisors or administrators may create valuation proposals.",
      });
      return;
    }

    const {
      consignmentId,
      min,
      max,
      currency,
      methodology,
      notes,
      specialistAssessmentStatus,
      assignedSpecialist,
      valuationPurpose,
    } = req.body;

    const consignment = await Consignment.findById(consignmentId);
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
        error: "You cannot create a valuation proposal for a consignment assigned to another advisor.",
      });
      return;
    }

    const seller = await User.findById(consignment.sellerId).select("fullName email");
    const sellerName = seller?.fullName || consignment.preferredContact.fullName;
    const sellerEmail = seller?.email || consignment.preferredContact.email;

    const valuation = await Valuation.create({
      consignmentId: consignment._id,
      assetId: consignment.linkedAssetId,
      assetTitle: consignment.assetTitle,
      department: consignment.category,
      clientId: consignment.sellerId,
      createdByAdvisorId: req.user._id,
      clientName: sellerName,
      clientEmail: sellerEmail,
      indicativeRange: {
        min,
        max,
        currency: currency || "USD",
      },
      valuationPurpose: valuationPurpose || "private-sale",
      methodology,
      specialistAssessmentStatus: specialistAssessmentStatus || "pending",
      assignedSpecialist,
      status: "completed",
      sellerDecision: "pending",
      notes,
      issuedAt: new Date(),
      history: [
        {
          version: 1,
          min,
          max,
          currency: currency || "USD",
          methodology,
          specialistAssessmentStatus: specialistAssessmentStatus || "pending",
          notes,
          action: "created",
          actorId: req.user._id,
          actorRole: req.user.role,
          timestamp: new Date(),
        },
      ],
    });

    consignment.linkedValuationId = valuation._id as any;
    consignment.approvedValuation = {
      valuationId: valuation._id as any,
      min,
      max,
      currency: currency || "USD",
      sellerDecision: "pending",
      updatedAt: new Date(),
    };
    await consignment.save();

    await logAuditEvent({
      userId: req.user._id,
      action: "VALUATION_PROPOSAL_CREATED",
      entityType: "Valuation",
      entityId: valuation._id.toString(),
      req,
      changes: {
        consignmentId: consignment._id.toString(),
        referenceNumber: consignment.referenceNumber,
        min,
        max,
        currency: currency || "USD",
        specialistAssessmentStatus,
      },
    });

    const notificationSent = await emailService.sendValuationProposalCreated({
      email: consignment.preferredContact.email || sellerEmail,
      fullName: consignment.preferredContact.fullName || sellerName,
      assetTitle: consignment.assetTitle,
      referenceNumber: consignment.referenceNumber,
      min,
      max,
      currency: currency || "USD",
      methodology,
    });

    res.status(201).json({
      success: true,
      message: "Preliminary valuation proposal created and linked to consignment.",
      notificationSent,
      valuation,
    });
  } catch (err: any) {
    console.error("[DARBAAR Create Valuation Error]:", err?.message || err);
    res.status(500).json({
      success: false,
      error: "Unable to create valuation proposal.",
    });
  }
}

export async function updateValuationProposal(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user || (req.user.role !== "admin" && req.user.role !== "advisor")) {
      res.status(403).json({
        success: false,
        error: "Only authorized advisors or administrators may update valuation proposals.",
      });
      return;
    }

    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, error: "Invalid valuation identifier." });
      return;
    }

    const valuation = await Valuation.findById(id);
    if (!valuation) {
      res.status(404).json({ success: false, error: "Valuation proposal not found." });
      return;
    }

    if (req.user.role === "advisor" && valuation.consignmentId) {
      const linkedConsignment = await Consignment.findById(valuation.consignmentId).select(
        "assignedAdvisorId"
      );
      if (
        linkedConsignment?.assignedAdvisorId &&
        linkedConsignment.assignedAdvisorId.toString() !== req.user._id.toString()
      ) {
        res.status(403).json({
          success: false,
          error: "You cannot modify a valuation proposal for a consignment assigned to another advisor.",
        });
        return;
      }
    }

    const nextMin =
      typeof req.body.min === "number" ? req.body.min : valuation.indicativeRange.min;
    const nextMax =
      typeof req.body.max === "number" ? req.body.max : valuation.indicativeRange.max;
    if (nextMax < nextMin) {
      res.status(400).json({
        success: false,
        error: "High estimate must be greater than or equal to low estimate.",
      });
      return;
    }

    const nextCurrency = req.body.currency ?? valuation.indicativeRange.currency;
    const nextMethodology = req.body.methodology ?? valuation.methodology;
    const nextSpecialistStatus =
      req.body.specialistAssessmentStatus ?? valuation.specialistAssessmentStatus;
    const nextNotes = req.body.notes ?? valuation.notes;

    const rangeChanged =
      nextMin !== valuation.indicativeRange.min ||
      nextMax !== valuation.indicativeRange.max ||
      nextCurrency !== valuation.indicativeRange.currency;

    valuation.indicativeRange = { min: nextMin, max: nextMax, currency: nextCurrency };
    valuation.methodology = nextMethodology;
    valuation.specialistAssessmentStatus = nextSpecialistStatus;
    if (req.body.assignedSpecialist !== undefined) {
      valuation.assignedSpecialist = req.body.assignedSpecialist;
    }
    if (req.body.notes !== undefined) valuation.notes = req.body.notes;
    if (req.body.status !== undefined) valuation.status = req.body.status;
    if (rangeChanged) {
      valuation.sellerDecision = "pending";
      valuation.sellerDecisionNote = undefined;
      valuation.sellerDecidedAt = undefined;
    }

    const nextVersion = (valuation.history?.length || 0) + 1;
    valuation.history.push({
      version: nextVersion,
      min: nextMin,
      max: nextMax,
      currency: nextCurrency,
      methodology: nextMethodology,
      specialistAssessmentStatus: nextSpecialistStatus,
      notes: nextNotes,
      action: "updated",
      actorId: req.user._id as any,
      actorRole: req.user.role,
      timestamp: new Date(),
    });

    await valuation.save();

    if (valuation.consignmentId) {
      await Consignment.findByIdAndUpdate(valuation.consignmentId, {
        $set: {
          approvedValuation: {
            valuationId: valuation._id,
            min: nextMin,
            max: nextMax,
            currency: nextCurrency,
            sellerDecision: valuation.sellerDecision,
            updatedAt: new Date(),
          },
        },
      });
    }

    await logAuditEvent({
      userId: req.user._id,
      action: "VALUATION_PROPOSAL_UPDATED",
      entityType: "Valuation",
      entityId: valuation._id.toString(),
      req,
      changes: {
        version: nextVersion,
        min: nextMin,
        max: nextMax,
        currency: nextCurrency,
        rangeChanged,
      },
    });

    res.status(200).json({
      success: true,
      message: "Valuation proposal updated with full history preserved.",
      valuation,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to update valuation proposal.",
    });
  }
}

export async function getMyValuations(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const valuations = await Valuation.find({ clientId: req.user._id })
      .populate("consignmentId", "referenceNumber status assetTitle")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: valuations.length,
      valuations,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to load valuation proposals.",
    });
  }
}

export async function listAllValuationsAdmin(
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

    const [valuations, total] = await Promise.all([
      Valuation.find({})
        .populate("consignmentId", "referenceNumber status assetTitle sellerEstimatedValue")
        .populate("clientId", "fullName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Valuation.countDocuments({}),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      limit,
      count: valuations.length,
      valuations,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to load valuation registry.",
    });
  }
}

export async function respondToValuationProposal(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const id = String(req.params.id || "").trim();
    const { decision, note } = req.body as {
      decision: "accepted" | "declined" | "clarification_requested";
      note?: string;
    };

    const valuation = await Valuation.findById(id);
    if (!valuation) {
      res.status(404).json({ success: false, error: "Valuation proposal not found." });
      return;
    }

    if (valuation.clientId.toString() !== req.user._id.toString()) {
      res.status(403).json({
        success: false,
        error: "Only the owning consignor may record a decision on this valuation proposal.",
      });
      return;
    }

    valuation.sellerDecision = decision;
    valuation.sellerDecisionNote = note;
    valuation.sellerDecidedAt = new Date();

    const actionMap = {
      accepted: "seller_accepted",
      declined: "seller_declined",
      clarification_requested: "seller_clarification_requested",
    } as const;

    valuation.history.push({
      version: (valuation.history?.length || 0) + 1,
      min: valuation.indicativeRange.min,
      max: valuation.indicativeRange.max,
      currency: valuation.indicativeRange.currency,
      methodology: valuation.methodology,
      specialistAssessmentStatus: valuation.specialistAssessmentStatus,
      notes: note,
      action: actionMap[decision],
      actorId: req.user._id as any,
      actorRole: req.user.role,
      timestamp: new Date(),
    });

    await valuation.save();

    let consignmentRef = "CONSIGNMENT";
    if (valuation.consignmentId) {
      const updatedConsignment = await Consignment.findByIdAndUpdate(
        valuation.consignmentId,
        {
          $set: {
            "approvedValuation.sellerDecision": decision,
            "approvedValuation.updatedAt": new Date(),
          },
        },
        { new: true }
      );
      if (updatedConsignment?.referenceNumber) {
        consignmentRef = updatedConsignment.referenceNumber;
      }
    }

    await logAuditEvent({
      userId: req.user._id,
      action: "VALUATION_SELLER_DECISION",
      entityType: "Valuation",
      entityId: valuation._id.toString(),
      req,
      changes: {
        decision,
        note,
        consignmentId: valuation.consignmentId?.toString(),
      },
    });

    const notificationSent = await emailService.sendValuationDecisionNotification({
      sellerName: req.user.fullName,
      sellerEmail: req.user.email,
      assetTitle: valuation.assetTitle,
      referenceNumber: consignmentRef,
      decision,
      note,
    });

    res.status(200).json({
      success: true,
      message: `Valuation decision (${decision}) recorded.`,
      notificationSent,
      valuation,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to record seller decision.",
    });
  }
}
