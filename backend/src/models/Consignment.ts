import mongoose, { Document, Model, Schema } from "mongoose";
import { AssetCategoryType } from "./Asset";

export type ConsignmentStatusType =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Documentation Required"
  | "Verification Pending"
  | "Approved"
  | "Listed"
  | "Offer Received"
  | "In Negotiation"
  | "Sold"
  | "Closed"
  | "Rejected"
  | "Withdrawn";

export interface IConsignmentStatusHistory {
  previousStatus: ConsignmentStatusType | null;
  newStatus: ConsignmentStatusType;
  actorId: mongoose.Types.ObjectId;
  actorRole: string;
  note?: string;
  timestamp: Date;
}

export interface IDocumentationRequest {
  _id?: mongoose.Types.ObjectId;
  requestedBy: mongoose.Types.ObjectId;
  requestedByRole: string;
  message: string;
  status: "open" | "resolved";
  requestedAt: Date;
  resolvedAt?: Date;
}

export interface IConsignment extends Document {
  referenceNumber: string;
  sellerId: mongoose.Types.ObjectId;
  assignedAdvisorId?: mongoose.Types.ObjectId;
  submissionToken?: string;
  assetTitle: string;
  category: AssetCategoryType;
  makerOrArtist: string;
  description: string;
  acquisitionDate?: string;
  sellerEstimatedValue: {
    amount: number;
    currency: string;
    note: string;
  };
  approvedValuation?: {
    valuationId?: mongoose.Types.ObjectId;
    min?: number;
    max?: number;
    currency?: string;
    sellerDecision?: "pending" | "accepted" | "declined" | "clarification_requested";
    updatedAt?: Date;
  };
  condition: string;
  provenanceSummary: string;
  ownershipDeclared: boolean;
  ownershipDeclarationText?: string;
  preferredContact: {
    fullName: string;
    email: string;
    phone?: string;
    preferredMethod: "email" | "phone";
  };
  preferredLocation: string;
  photoDocumentIds: mongoose.Types.ObjectId[];
  supportingDocumentIds: mongoose.Types.ObjectId[];
  status: ConsignmentStatusType;
  statusHistory: IConsignmentStatusHistory[];
  documentationRequests: IDocumentationRequest[];
  linkedAssetId?: mongoose.Types.ObjectId;
  linkedValuationId?: mongoose.Types.ObjectId;
  submittedAt?: Date;
  rejectedReason?: string;
  withdrawnReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ConsignmentStatusHistorySchema = new Schema<IConsignmentStatusHistory>(
  {
    previousStatus: { type: String, default: null },
    newStatus: { type: String, required: true },
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actorRole: { type: String, required: true },
    note: { type: String, trim: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const DocumentationRequestSchema = new Schema<IDocumentationRequest>({
  requestedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  requestedByRole: { type: String, required: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: ["open", "resolved"], default: "open" },
  requestedAt: { type: Date, default: Date.now },
  resolvedAt: { type: Date },
});

const ConsignmentSchema = new Schema<IConsignment>(
  {
    referenceNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    assignedAdvisorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    submissionToken: {
      type: String,
      trim: true,
    },
    assetTitle: {
      type: String,
      required: [true, "Asset title is required"],
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      enum: ["fine-art", "timepieces", "collectibles", "private-sales"],
      required: true,
      index: true,
    },
    makerOrArtist: {
      type: String,
      required: [true, "Maker, artist, or brand is required"],
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: [true, "Asset description is required"],
      trim: true,
      maxlength: 5000,
    },
    acquisitionDate: {
      type: String,
      trim: true,
      maxlength: 80,
    },
    sellerEstimatedValue: {
      amount: { type: Number, required: true, min: 0 },
      currency: {
        type: String,
        required: true,
        enum: ["USD", "GBP", "EUR", "CHF", "AED", "INR", "SGD", "HKD"],
        default: "USD",
      },
      note: {
        type: String,
        default:
          "Seller-provided estimate only. This figure is not an approved valuation or professional appraisal.",
      },
    },
    approvedValuation: {
      valuationId: { type: Schema.Types.ObjectId, ref: "Valuation" },
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
      currency: { type: String },
      sellerDecision: {
        type: String,
        enum: ["pending", "accepted", "declined", "clarification_requested"],
      },
      updatedAt: { type: Date },
    },
    condition: {
      type: String,
      required: [true, "Condition summary is required"],
      trim: true,
      maxlength: 2000,
    },
    provenanceSummary: {
      type: String,
      required: [true, "Provenance summary is required"],
      trim: true,
      maxlength: 3000,
    },
    ownershipDeclared: {
      type: Boolean,
      required: true,
      default: false,
    },
    ownershipDeclarationText: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    preferredContact: {
      fullName: { type: String, required: true, trim: true, maxlength: 120 },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, trim: true, maxlength: 40 },
      preferredMethod: { type: String, enum: ["email", "phone"], default: "email" },
    },
    preferredLocation: {
      type: String,
      required: true,
      enum: ["Geneva", "London", "New York", "Singapore", "Mumbai", "Dubai", "Other"],
      default: "Mumbai",
    },
    photoDocumentIds: [{ type: Schema.Types.ObjectId, ref: "SecureDocument" }],
    supportingDocumentIds: [{ type: Schema.Types.ObjectId, ref: "SecureDocument" }],
    status: {
      type: String,
      enum: [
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
      ],
      default: "Draft",
      index: true,
    },
    statusHistory: {
      type: [ConsignmentStatusHistorySchema],
      default: [],
    },
    documentationRequests: {
      type: [DocumentationRequestSchema],
      default: [],
    },
    linkedAssetId: { type: Schema.Types.ObjectId, ref: "Asset" },
    linkedValuationId: { type: Schema.Types.ObjectId, ref: "Valuation" },
    submittedAt: { type: Date },
    rejectedReason: { type: String, trim: true },
    withdrawnReason: { type: String, trim: true },
  },
  { timestamps: true }
);

ConsignmentSchema.index({ sellerId: 1, status: 1, createdAt: -1 });
ConsignmentSchema.index({ status: 1, category: 1, createdAt: -1 });
ConsignmentSchema.index({ sellerId: 1, submissionToken: 1 }, { unique: true, sparse: true });

export const Consignment: Model<IConsignment> =
  mongoose.models.Consignment || mongoose.model<IConsignment>("Consignment", ConsignmentSchema);
