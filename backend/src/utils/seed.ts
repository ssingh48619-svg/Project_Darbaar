import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import { connectDatabase } from "../config/database";
import { User } from "../models/User";
import { Asset } from "../models/Asset";

async function runSeed() {
  const masterEmail = process.env.MASTER_ADMIN_EMAIL?.trim().toLowerCase();
  const masterPassword = process.env.MASTER_ADMIN_PASSWORD?.trim();

  if (!masterEmail || !masterPassword) {
    console.error(
      "[DARBAAR] Missing MASTER_ADMIN_EMAIL or MASTER_ADMIN_PASSWORD in environment. Refusing hardcoded admin passwords."
    );
    process.exit(1);
  }

  if (masterPassword.length < 12) {
    console.error("[DARBAAR] MASTER_ADMIN_PASSWORD must be at least 12 characters.");
    process.exit(1);
  }

  const isConnected = await connectDatabase();
  if (!isConnected) {
    console.error("[DARBAAR] Cannot seed: Database not connected. Check MONGODB_URI.");
    process.exit(1);
  }

  try {
    await Asset.deleteMany({ isDemonstration: true });

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(masterPassword, salt);

    const existingAdmin = await User.findOne({ email: masterEmail });
    if (existingAdmin) {
      existingAdmin.passwordHash = passwordHash;
      existingAdmin.role = "admin";
      existingAdmin.isKycVerified = true;
      existingAdmin.isEmailVerified = true;
      existingAdmin.passwordChangedAt = new Date();
      await existingAdmin.save();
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
    }

    const [totalUsers, totalAssets] = await Promise.all([
      User.countDocuments(),
      Asset.countDocuments(),
    ]);
    console.log(`[DARBAAR] Bootstrap complete. Users: ${totalUsers}, Assets: ${totalAssets}.`);
    process.exit(0);
  } catch (err: any) {
    console.error("[DARBAAR] Seed failed:", err.message);
    process.exit(1);
  }
}

runSeed();
