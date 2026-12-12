import mongoose, { Document, Model, Schema } from "mongoose";

export type SecureDocumentType =
  | "ownership"
  | "invoice"
  | "provenance"
  | "condition_report"
  | "independent_assessment"
  | "consignment_agreement"
  | "photograph";

export interface ISecureDocument extends Document {
  documentKey: string;
  ownerId: mongoose.Types.ObjectId;
  consignmentId?: mongoose.Types.ObjectId;
  assetId?: mongoose.Types.ObjectId;
  documentType: SecureDocumentType;
  originalFilename: string;
  mimeType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
  extension: "pdf" | "jpg" | "jpeg" | "png" | "webp";
  sizeBytes: number;
  storageProvider: "cloudinary_authenticated" | "private_inline_fallback";
  storagePublicId: string;
  storageFormat: string;
  resourceType: "raw" | "image";
  sha256Checksum: string;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedByRole: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SecureDocumentSchema = new Schema<ISecureDocument>(
  {
    documentKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    consignmentId: {
      type: Schema.Types.ObjectId,
      ref: "Consignment",
      index: true,
    },
    assetId: {
      type: Schema.Types.ObjectId,
      ref: "Asset",
      index: true,
    },
    documentType: {
      type: String,
      enum: [
        "ownership",
        "invoice",
        "provenance",
        "condition_report",
        "independent_assessment",
        "consignment_agreement",
        "photograph",
      ],
      required: true,
      index: true,
    },
    originalFilename: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      enum: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
      required: true,
    },
    extension: {
      type: String,
      enum: ["pdf", "jpg", "jpeg", "png", "webp"],
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 1,
    },
    storageProvider: {
      type: String,
      enum: ["cloudinary_authenticated", "private_inline_fallback"],
      required: true,
    },
    storagePublicId: {
      type: String,
      required: true,
      select: false,
    },
    storageFormat: {
      type: String,
      required: true,
    },
    resourceType: {
      type: String,
      enum: ["raw", "image"],
      required: true,
    },
    sha256Checksum: {
      type: String,
      required: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    uploadedByRole: {
      type: String,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

SecureDocumentSchema.index({ ownerId: 1, isDeleted: 1, createdAt: -1 });
SecureDocumentSchema.index({ consignmentId: 1, isDeleted: 1 });

export const SecureDocument: Model<ISecureDocument> =
  mongoose.models.SecureDocument ||
  mongoose.model<ISecureDocument>("SecureDocument", SecureDocumentSchema);
