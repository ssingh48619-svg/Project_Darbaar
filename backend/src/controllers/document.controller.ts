import crypto from "crypto";
import { Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth";
import { SecureDocument, SecureDocumentType } from "../models/SecureDocument";
import { Consignment } from "../models/Consignment";
import {
  sanitizeDocumentFilename,
  validateDocumentFileSignature,
} from "../middleware/documentUpload";
import {
  deletePrivateDocumentAsset,
  generateSignedPrivateDocumentUrl,
  uploadPrivateDocumentBuffer,
} from "../services/cloudinary.service";
import { isCloudinaryConfigured } from "../config/cloudinary";
import { logAuditEvent } from "../services/audit.service";

const VALID_DOCUMENT_TYPES: SecureDocumentType[] = [
  "ownership",
  "invoice",
  "provenance",
  "condition_report",
  "independent_assessment",
  "consignment_agreement",
  "photograph",
];

function toSafeDocumentDto(doc: any) {
  return {
    id: doc._id,
    documentKey: doc.documentKey,
    consignmentId: doc.consignmentId || null,
    assetId: doc.assetId || null,
    documentType: doc.documentType,
    originalFilename: doc.originalFilename,
    mimeType: doc.mimeType,
    extension: doc.extension,
    sizeBytes: doc.sizeBytes,
    storageProvider: doc.storageProvider,
    uploadedByRole: doc.uploadedByRole,
    createdAt: doc.createdAt,
  };
}

function canUserAccessDocument(doc: any, user: any, consignment?: any): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (doc.ownerId && doc.ownerId.toString() === user._id.toString()) return true;

  // Advisors may only access documents attached to consignments within their authorized scope
  if (user.role === "advisor" && doc.consignmentId) {
    if (!consignment) return false;
    if (
      consignment.assignedAdvisorId &&
      consignment.assignedAdvisorId.toString() !== user._id.toString()
    ) {
      return false;
    }
    return true;
  }

  return false;
}

export async function uploadPrivateDocument(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        success: false,
        error: "No file attached. Supply a PDF, JPEG, PNG, or WebP under field 'document'.",
      });
      return;
    }

    const sig = validateDocumentFileSignature(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname
    );
    if (!sig.valid) {
      res.status(400).json({
        success: false,
        error: sig.error || "Invalid or unsupported file signature.",
      });
      return;
    }

    const rawDocType = String(req.body?.documentType || "provenance").trim() as SecureDocumentType;
    if (!VALID_DOCUMENT_TYPES.includes(rawDocType)) {
      res.status(400).json({
        success: false,
        error: "Invalid documentType classification.",
      });
      return;
    }

    const rawConsignmentId = req.body?.consignmentId ? String(req.body.consignmentId).trim() : "";
    let linkedConsignment: any = null;
    if (rawConsignmentId) {
      if (!mongoose.Types.ObjectId.isValid(rawConsignmentId)) {
        res.status(400).json({ success: false, error: "Invalid consignmentId." });
        return;
      }
      linkedConsignment = await Consignment.findById(rawConsignmentId);
      if (!linkedConsignment) {
        res.status(404).json({ success: false, error: "Target consignment not found." });
        return;
      }
      const isOwner = linkedConsignment.sellerId.toString() === req.user._id.toString();
      const isStaff = req.user.role === "admin" || req.user.role === "advisor";
      if (!isOwner && !isStaff) {
        res.status(403).json({
          success: false,
          error: "Access denied. You cannot attach documents to another user's consignment.",
        });
        return;
      }
    }

    if (!isCloudinaryConfigured()) {
      res.status(503).json({
        success: false,
        error:
          "Private document storage is not configured on this server. Confidential uploads are disabled to prevent insecure storage.",
      });
      return;
    }

    const documentKey = crypto.randomUUID();
    const sha256Checksum = crypto.createHash("sha256").update(req.file.buffer).digest("hex");
    const safeFilename = sanitizeDocumentFilename(req.file.originalname);

    const uploaded = await uploadPrivateDocumentBuffer(req.file.buffer, {
      documentKey,
      mimeType: req.file.mimetype as any,
      extension: sig.extension,
    });

    const ownerId = linkedConsignment ? linkedConsignment.sellerId : req.user._id;

    let record: any;
    try {
      record = await SecureDocument.create({
        documentKey,
        ownerId,
        consignmentId: linkedConsignment?._id,
        documentType: rawDocType,
        originalFilename: safeFilename,
        mimeType: req.file.mimetype,
        extension: sig.extension,
        sizeBytes: req.file.size,
        storageProvider: "cloudinary_authenticated",
        storagePublicId: uploaded.publicId,
        storageFormat: uploaded.format,
        resourceType: uploaded.resourceType,
        sha256Checksum,
        uploadedBy: req.user._id,
        uploadedByRole: req.user.role,
      });
    } catch (dbErr) {
      await deletePrivateDocumentAsset({
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
      }).catch(() => {});
      throw dbErr;
    }

    if (linkedConsignment) {
      if (rawDocType === "photograph") {
        linkedConsignment.photoDocumentIds.push(record._id as any);
      } else {
        linkedConsignment.supportingDocumentIds.push(record._id as any);
      }
      await linkedConsignment.save();
    }

    await logAuditEvent({
      userId: req.user._id,
      action: "DOCUMENT_UPLOADED",
      entityType: "SecureDocument",
      entityId: record._id.toString(),
      req,
      changes: {
        documentType: rawDocType,
        sizeBytes: record.sizeBytes,
        consignmentId: linkedConsignment?._id?.toString(),
        storageProvider: record.storageProvider,
      },
    });

    res.status(201).json({
      success: true,
      message: "Confidential document stored in private access-controlled vault.",
      document: toSafeDocumentDto(record),
    });
  } catch (err: any) {
    console.error("[DARBAAR Private Document Upload Error]:", err?.message || err);
    res.status(500).json({
      success: false,
      error: "Unable to securely upload confidential document.",
    });
  }
}

export async function getMyDocuments(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const docs = await SecureDocument.find({
      ownerId: req.user._id,
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: docs.length,
      documents: docs.map(toSafeDocumentDto),
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to list your private documents.",
    });
  }
}

export async function getAdminDocuments(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user || (req.user.role !== "admin" && req.user.role !== "advisor")) {
      res.status(403).json({ success: false, error: "Authorized advisory or admin role required." });
      return;
    }

    const filter: Record<string, unknown> = { isDeleted: false };
    if (typeof req.query.consignmentId === "string" && req.query.consignmentId.trim()) {
      const cid = req.query.consignmentId.trim();
      if (!mongoose.Types.ObjectId.isValid(cid)) {
        res.status(400).json({ success: false, error: "Invalid consignmentId filter." });
        return;
      }
      filter.consignmentId = cid;
    } else if (req.user.role === "advisor") {
      // Advisors only view documents linked to consignments (never standalone personal user docs)
      filter.consignmentId = { $exists: true, $ne: null };
    }

    const docs = await SecureDocument.find(filter)
      .populate("ownerId", "fullName email")
      .populate("consignmentId", "referenceNumber assetTitle assignedAdvisorId")
      .sort({ createdAt: -1 })
      .limit(100);

    const scopedDocs =
      req.user.role === "advisor"
        ? docs.filter((d: any) => {
            const c = d.consignmentId;
            if (!c) return false;
            return (
              !c.assignedAdvisorId || c.assignedAdvisorId.toString() === req.user!._id.toString()
            );
          })
        : docs;

    res.status(200).json({
      success: true,
      count: scopedDocs.length,
      documents: scopedDocs.map((d: any) => ({
        ...toSafeDocumentDto(d),
        owner:
          d.ownerId && typeof d.ownerId === "object"
            ? { id: d.ownerId._id, fullName: d.ownerId.fullName, email: d.ownerId.email }
            : undefined,
        consignment:
          d.consignmentId && typeof d.consignmentId === "object"
            ? {
                id: d.consignmentId._id,
                referenceNumber: d.consignmentId.referenceNumber,
                assetTitle: d.consignmentId.assetTitle,
              }
            : undefined,
      })),
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to load authorized documents.",
    });
  }
}

export async function getPrivateDocumentAccessUrl(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const idParam = String(req.params.id || "").trim();
    const doc = mongoose.Types.ObjectId.isValid(idParam)
      ? await SecureDocument.findOne({ _id: idParam, isDeleted: false }).select("+storagePublicId")
      : await SecureDocument.findOne({ documentKey: idParam, isDeleted: false }).select(
          "+storagePublicId"
        );

    if (!doc) {
      res.status(404).json({ success: false, error: "Document not found." });
      return;
    }

    let consignment: any = null;
    if (doc.consignmentId) {
      consignment = await Consignment.findById(doc.consignmentId).select("assignedAdvisorId");
    }

    if (!canUserAccessDocument(doc, req.user, consignment)) {
      await logAuditEvent({
        userId: req.user._id,
        action: "DOCUMENT_ACCESS_DENIED",
        entityType: "SecureDocument",
        entityId: doc._id.toString(),
        req,
      });
      res.status(403).json({
        success: false,
        error: "Access denied. You do not have clearance to inspect this confidential document.",
      });
      return;
    }

    const signedUrl = generateSignedPrivateDocumentUrl({
      publicId: doc.storagePublicId,
      format: doc.storageFormat,
      resourceType: doc.resourceType,
      ttlSeconds: 120,
    });

    await logAuditEvent({
      userId: req.user._id,
      action: "DOCUMENT_ACCESSED",
      entityType: "SecureDocument",
      entityId: doc._id.toString(),
      req,
      changes: {
        documentType: doc.documentType,
        expiresInSeconds: 120,
      },
    });

    res.status(200).json({
      success: true,
      accessUrl: signedUrl,
      expiresInSeconds: 120,
      document: toSafeDocumentDto(doc),
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err?.message || "Unable to issue signed private document URL.",
    });
  }
}

export async function deletePrivateDocument(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required." });
      return;
    }

    const idParam = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(idParam)) {
      res.status(400).json({ success: false, error: "Invalid document identifier." });
      return;
    }

    const doc = await SecureDocument.findOne({ _id: idParam, isDeleted: false }).select(
      "+storagePublicId"
    );
    if (!doc) {
      res.status(404).json({ success: false, error: "Document not found." });
      return;
    }

    const isOwner = doc.ownerId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      res.status(403).json({
        success: false,
        error: "Only the document owner or an administrator may remove this document.",
      });
      return;
    }

    if (doc.consignmentId && req.user.role !== "admin") {
      const consignment = await Consignment.findById(doc.consignmentId).select("status");
      if (
        consignment &&
        ["Listed", "Offer Received", "In Negotiation", "Sold", "Closed"].includes(consignment.status)
      ) {
        res.status(400).json({
          success: false,
          error: "Documents attached to listed or concluded consignments cannot be removed by the seller.",
        });
        return;
      }
    }

    await deletePrivateDocumentAsset({
      publicId: doc.storagePublicId,
      resourceType: doc.resourceType,
    }).catch((e) => console.warn("[DARBAAR Private Doc Delete Warning]:", e?.message));

    doc.isDeleted = true;
    await doc.save();

    if (doc.consignmentId) {
      await Consignment.findByIdAndUpdate(doc.consignmentId, {
        $pull: {
          photoDocumentIds: doc._id,
          supportingDocumentIds: doc._id,
        },
      }).catch(() => {});
    }

    await logAuditEvent({
      userId: req.user._id,
      action: "DOCUMENT_DELETED",
      entityType: "SecureDocument",
      entityId: doc._id.toString(),
      req,
      changes: { documentType: doc.documentType },
    });

    res.status(200).json({
      success: true,
      message: "Private document removed.",
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Unable to delete private document.",
    });
  }
}
