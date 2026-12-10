import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import { connectDatabase } from "../config/database";
import { User } from "../models/User";

async function upsertMaster() {
  const masterEmail = process.env.MASTER_ADMIN_EMAIL?.trim().toLowerCase();
  const masterPassword = process.env.MASTER_ADMIN_PASSWORD?.trim();

  if (!masterEmail || !masterPassword) {
    console.error(
      "[DARBAAR] Missing MASTER_ADMIN_EMAIL or MASTER_ADMIN_PASSWORD environment variables. Refusing default credentials."
    );
    process.exit(1);
  }

  if (masterPassword.length < 12) {
    console.error("[DARBAAR] MASTER_ADMIN_PASSWORD must be at least 12 characters.");
    process.exit(1);
  }

  const isConnected = await connectDatabase();
  if (!isConnected) {
    console.error("[DARBAAR] Cannot connect to MongoDB Atlas.");
    process.exit(1);
  }

  try {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(masterPassword, salt);

    let user = await User.findOne({ email: masterEmail });

    if (user) {
      user.passwordHash = passwordHash;
      user.role = "admin";
      user.isKycVerified = true;
      user.isEmailVerified = true;
      user.passwordChangedAt = new Date();
      await user.save();
      console.log(`[DARBAAR] Existing master account updated cleanly for ${masterEmail}.`);
    } else {
      await User.create({
        fullName: process.env.MASTER_ADMIN_NAME?.trim() || "DARBAAR Administrator",
        email: masterEmail,
        passwordHash,
        role: "admin",
        isKycVerified: true,
        isEmailVerified: true,
        passwordChangedAt: new Date(),
        preferredCurrency: "INR",
        preferredSalon: "Mumbai",
      });
      console.log(`[DARBAAR] Master administrator provisioned for ${masterEmail}.`);
    }

    process.exit(0);
  } catch (err: any) {
    console.error("[DARBAAR] Upsert failed:", err.message);
    process.exit(1);
  }
}

upsertMaster();
