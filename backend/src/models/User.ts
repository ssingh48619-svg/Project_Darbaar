import mongoose, { Document, Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";

export type UserRole = "client" | "dealer" | "advisor" | "admin";

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  country?: string;
  preferredCurrency: string;
  preferredSalon?: string;
  isKycVerified: boolean;
  kycDocuments: string[];
  isEmailVerified: boolean;
  emailVerificationOtpHash?: string;
  emailVerificationOtpExpires?: Date;
  emailVerificationAttempts: number;
  lastOtpSentAt?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;
  passwordChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const stripSensitiveFields = (_doc: any, ret: any) => {
  delete ret.passwordHash;
  delete ret.password;
  delete ret.emailVerificationOtpHash;
  delete ret.emailVerificationOtp;
  delete ret.emailVerificationOtpExpires;
  delete ret.emailVerificationAttempts;
  delete ret.passwordResetTokenHash;
  delete ret.passwordResetExpires;
  delete ret.__v;
  return ret;
};

const UserSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, "Confidential email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },
    role: {
      type: String,
      enum: ["client", "dealer", "advisor", "admin"],
      default: "client",
      index: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
    },
    preferredCurrency: {
      type: String,
      default: "USD",
      enum: ["USD", "GBP", "EUR", "CHF", "AED", "INR", "SGD", "HKD"],
    },
    preferredSalon: {
      type: String,
      enum: ["Geneva", "London", "New York", "Singapore", "Mumbai", "Dubai"],
      default: "Geneva",
    },
    isKycVerified: {
      type: Boolean,
      default: false,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    emailVerificationOtpHash: {
      type: String,
      select: false,
    },
    emailVerificationOtpExpires: {
      type: Date,
      select: false,
    },
    emailVerificationAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    lastOtpSentAt: {
      type: Date,
      select: false,
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
    },
    kycDocuments: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { transform: stripSensitiveFields },
    toObject: { transform: stripSensitiveFields },
  }
);

UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
