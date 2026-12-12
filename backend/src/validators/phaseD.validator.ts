import { z } from "zod";
import mongoose from "mongoose";

const objectIdString = z
  .string()
  .trim()
  .refine((v) => mongoose.Types.ObjectId.isValid(v), "Invalid identifier");

const CURRENCY_ENUM = z.enum(["USD", "GBP", "EUR", "CHF", "AED", "INR", "SGD", "HKD"]);
const CATEGORY_ENUM = z.enum(["fine-art", "timepieces", "collectibles", "private-sales"]);
const LOCATION_ENUM = z.enum([
  "Geneva",
  "London",
  "New York",
  "Singapore",
  "Mumbai",
  "Dubai",
  "Other",
]);
const CONSIGNMENT_STATUS_ENUM = z.enum([
  "Draft",
  "Submitted",
  "Under Review",
  "Documentation Required",
  "Verification Pending",
  "Approved",
  "Listed",
  "Offer Received",
  "In Negotiation",
  "Sold",
  "Closed",
  "Rejected",
  "Withdrawn",
]);

export const CreateConsignmentSchema = z.object({
  body: z
    .object({
      assetTitle: z.string().trim().min(3, "Asset title must be at least 3 characters").max(200),
      category: CATEGORY_ENUM,
      makerOrArtist: z
        .string()
        .trim()
        .min(2, "Maker, artist, or brand is required")
        .max(160),
      description: z
        .string()
        .trim()
        .min(10, "Detailed description must be at least 10 characters")
        .max(5000),
      acquisitionDate: z.string().trim().max(80).optional(),
      estimatedValue: z.coerce.number().min(0, "Estimated value cannot be negative").max(500_000_000),
      currency: CURRENCY_ENUM.default("USD"),
      condition: z.string().trim().min(3, "Condition details are required").max(2000),
      provenanceSummary: z
        .string()
        .trim()
        .min(5, "Available provenance information is required")
        .max(3000),
      ownershipDeclared: z.boolean().default(false),
      ownershipDeclarationText: z.string().trim().max(1000).optional(),
      preferredContact: z
        .object({
          fullName: z.string().trim().min(2).max(120),
          email: z.string().trim().email("Valid contact email is required"),
          phone: z.string().trim().max(40).optional(),
          preferredMethod: z.enum(["email", "phone"]).default("email"),
        })
        .strict(),
      preferredLocation: LOCATION_ENUM.default("Mumbai"),
      photoDocumentIds: z.array(objectIdString).max(12).optional().default([]),
      supportingDocumentIds: z.array(objectIdString).max(20).optional().default([]),
      submissionToken: z.string().trim().min(8).max(120).optional(),
      submitImmediately: z.boolean().optional().default(false),
    })
    .strict()
    .refine(
      (data) => !data.submitImmediately || data.ownershipDeclared === true,
      {
        message: "Ownership declaration must be confirmed before submitting a consignment.",
        path: ["ownershipDeclared"],
      }
    ),
});

export const UpdateConsignmentSchema = z.object({
  params: z.object({ id: objectIdString }),
  body: z
    .object({
      assetTitle: z.string().trim().min(3).max(200).optional(),
      category: CATEGORY_ENUM.optional(),
      makerOrArtist: z.string().trim().min(2).max(160).optional(),
      description: z.string().trim().min(10).max(5000).optional(),
      acquisitionDate: z.string().trim().max(80).optional(),
      estimatedValue: z.coerce.number().min(0).max(500_000_000).optional(),
      currency: CURRENCY_ENUM.optional(),
      condition: z.string().trim().min(3).max(2000).optional(),
      provenanceSummary: z.string().trim().min(5).max(3000).optional(),
      ownershipDeclared: z.boolean().optional(),
      ownershipDeclarationText: z.string().trim().max(1000).optional(),
      preferredContact: z
        .object({
          fullName: z.string().trim().min(2).max(120),
          email: z.string().trim().email(),
          phone: z.string().trim().max(40).optional(),
          preferredMethod: z.enum(["email", "phone"]).default("email"),
        })
        .strict()
        .optional(),
      preferredLocation: LOCATION_ENUM.optional(),
      photoDocumentIds: z.array(objectIdString).max(12).optional(),
      supportingDocumentIds: z.array(objectIdString).max(20).optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, "At least one editable field is required"),
});

export const ConsignmentStatusTransitionSchema = z.object({
  params: z.object({ id: objectIdString }),
  body: z
    .object({
      status: CONSIGNMENT_STATUS_ENUM,
      note: z.string().trim().max(1500).optional(),
      reason: z.string().trim().max(1000).optional(),
      assignedAdvisorId: objectIdString.optional(),
    })
    .strict(),
});

export const DocumentationRequestSchema = z.object({
  params: z.object({ id: objectIdString }),
  body: z
    .object({
      message: z.string().trim().min(5, "Please specify what documentation is required").max(1500),
      moveToDocumentationRequired: z.boolean().optional().default(true),
    })
    .strict(),
});

export const ListConsignmentsQuerySchema = z.object({
  query: z.object({
    status: z.string().trim().max(50).optional(),
    category: z.string().trim().max(50).optional(),
    search: z.string().trim().max(120).optional(),
    page: z.coerce.number().int().min(1).max(1000).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  }),
});

export const CreateValuationProposalSchema = z.object({
  body: z
    .object({
      consignmentId: objectIdString,
      min: z.coerce.number().min(0, "Minimum range cannot be negative").max(500_000_000),
      max: z.coerce.number().min(0, "Maximum range cannot be negative").max(500_000_000),
      currency: CURRENCY_ENUM.default("USD"),
      methodology: z.string().trim().min(5, "Methodology is required").max(2000),
      notes: z.string().trim().max(2000).optional(),
      specialistAssessmentStatus: z.enum(["pending", "completed"]).default("pending"),
      assignedSpecialist: z.string().trim().max(160).optional(),
      valuationPurpose: z
        .enum(["insurance", "private-sale", "estate-planning", "acquisition", "curiosity"])
        .optional()
        .default("private-sale"),
    })
    .strict()
    .refine((data) => data.max >= data.min, {
      message: "High estimate must be greater than or equal to low estimate.",
      path: ["max"],
    }),
});

export const UpdateValuationProposalSchema = z.object({
  params: z.object({ id: objectIdString }),
  body: z
    .object({
      min: z.coerce.number().min(0).max(500_000_000).optional(),
      max: z.coerce.number().min(0).max(500_000_000).optional(),
      currency: CURRENCY_ENUM.optional(),
      methodology: z.string().trim().min(5).max(2000).optional(),
      notes: z.string().trim().max(2000).optional(),
      specialistAssessmentStatus: z.enum(["pending", "completed"]).optional(),
      assignedSpecialist: z.string().trim().max(160).optional(),
      status: z.enum(["pending", "under-review", "completed", "archived"]).optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, "At least one field is required"),
});

export const SellerValuationDecisionSchema = z.object({
  params: z.object({ id: objectIdString }),
  body: z
    .object({
      decision: z.enum(["accepted", "declined", "clarification_requested"]),
      note: z.string().trim().max(1500).optional(),
    })
    .strict(),
});

export const AuditLogsQuerySchema = z.object({
  query: z.object({
    actor: z.string().trim().max(120).optional(),
    action: z.string().trim().max(100).optional(),
    entityType: z.string().trim().max(80).optional(),
    startDate: z.string().trim().max(40).optional(),
    endDate: z.string().trim().max(40).optional(),
    page: z.coerce.number().int().min(1).max(1000).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});
