import mongoose, { Document, Model, Schema } from "mongoose";

export type ValuationSellerDecision =
  | "pending"
  | "accepted"
  | "declined"
  | "clarification_requested";

export interface IValuationHistoryEntry {
  version: number;
  min: number;
  max: number;
  currency: string;
  methodology: string;
  specialistAssessmentStatus: "pending" | "completed";
  notes?: string;
  action:
    | "created"
    | "updated"
    | "seller_accepted"
    | "seller_declined"
    | "seller_clarification_requested";
  actorId: mongoose.Types.ObjectId;
  actorRole: string;
  timestamp: Date;
}

export interface IValuation extends Document {
  assetId?: mongoose.Types.ObjectId;
  consignmentId?: mongoose.Types.ObjectId;
  assetTitle: string;
  department: "fine-art" | "timepieces" | "collectibles" | "private-sales" | "other";
  clientId: mongoose.Types.ObjectId;
  createdByAdvisorId?: mongoose.Types.ObjectId;
  clientName: string;
  clientEmail: string;
  indicativeRange: {
    min: number;
    max: number;
    currency: string;
  };
  valuationPurpose: "insurance" | "private-sale" | "estate-planning" | "acquisition" | "curiosity";
  methodology: string;
  specialistAssessmentStatus: "pending" | "completed";
  assignedSpecialist?: string;
  status: "pending" | "under-review" | "completed" | "archived";
  sellerDecision: ValuationSellerDecision;
  sellerDecisionNote?: string;
  sellerDecidedAt?: Date;
  disclaimer: string;
  notes?: string;
  history: IValuationHistoryEntry[];
  issuedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ValuationHistorySchema = new Schema<IValuationHistoryEntry>(
  {
    version: { type: Number, required: true },
    min: { type: Number, required: true, min: 0 },
    max: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "USD" },
    methodology: { type: String, required: true },
    specialistAssessmentStatus: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
    notes: { type: String, trim: true },
    action: {
      type: String,
      enum: [
        "created",
        "updated",
        "seller_accepted",
        "seller_declined",
        "seller_clarification_requested",
      ],
      required: true,
    },
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actorRole: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ValuationSchema = new Schema<IValuation>(
  {
    assetId: { type: Schema.Types.ObjectId, ref: "Asset" },
    consignmentId: { type: Schema.Types.ObjectId, ref: "Consignment", index: true },
    assetTitle: { type: String, required: true, trim: true },
    department: {
      type: String,
      enum: ["fine-art", "timepieces", "collectibles", "private-sales", "other"],
      required: true,
    },
    clientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    createdByAdvisorId: { type: Schema.Types.ObjectId, ref: "User" },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, required: true, trim: true, lowercase: true },
    indicativeRange: {
      min: { type: Number, required: true, min: 0 },
      max: { type: Number, required: true, min: 0 },
      currency: { type: String, default: "USD" },
    },
    valuationPurpose: {
      type: String,
      enum: ["insurance", "private-sale", "estate-planning", "acquisition", "curiosity"],
      default: "private-sale",
    },
    methodology: {
      type: String,
      default: "Comparative market analysis and preliminary documentation review",
    },
    specialistAssessmentStatus: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
    assignedSpecialist: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "under-review", "completed", "archived"],
      default: "pending",
      index: true,
    },
    sellerDecision: {
      type: String,
      enum: ["pending", "accepted", "declined", "clarification_requested"],
      default: "pending",
      index: true,
    },
    sellerDecisionNote: { type: String, trim: true },
    sellerDecidedAt: { type: Date },
    disclaimer: {
      type: String,
      default:
        "Preliminary advisory estimate only. This range is illustrative and does not represent a guaranteed selling price, formal appraisal, or binding purchase commitment.",
    },
    notes: { type: String, trim: true },
    history: {
      type: [ValuationHistorySchema],
      default: [],
    },
    issuedAt: { type: Date },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

ValuationSchema.index({ consignmentId: 1, createdAt: -1 });
ValuationSchema.index({ clientId: 1, createdAt: -1 });

export const Valuation: Model<IValuation> =
  mongoose.models.Valuation || mongoose.model<IValuation>("Valuation", ValuationSchema);
