import dotenv from "dotenv";
dotenv.config();

import { connectDatabase } from "../config/database";
import { Asset } from "../models/Asset";
import { DEMONSTRATION_ASSETS } from "../data/demonstrationCatalog";

/**
 * Controlled CLI utility for seeding demonstration assets.
 *
 * Guardrails:
 * - Must explicitly set ALLOW_DEMO_SEED=true
 * - In NODE_ENV=production, must ALSO set ALLOW_DEMO_SEED_IN_PRODUCTION=true
 * - Never modifies or overwrites genuine listings (isDemonstration: false)
 * - Prevents duplicate entries by matching unique demonstration slug
 */
async function seedDemonstrationCatalog() {
  if (process.env.ALLOW_DEMO_SEED !== "true") {
    console.error(
      "[DARBAAR Demo Seed] Refused: set ALLOW_DEMO_SEED=true to explicitly authorize demonstration catalogue seeding."
    );
    process.exit(1);
  }

  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_DEMO_SEED_IN_PRODUCTION !== "true"
  ) {
    console.error(
      "[DARBAAR Demo Seed] Refused in production: set ALLOW_DEMO_SEED_IN_PRODUCTION=true only if intentionally configuring a demonstration environment."
    );
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error("[DARBAAR Demo Seed] Database connection failed. Check MONGODB_URI.");
    process.exit(1);
  }

  try {
    let inserted = 0;
    let skipped = 0;

    for (const demo of DEMONSTRATION_ASSETS) {
      const existing = await Asset.findOne({ slug: demo.slug }).select("_id isDemonstration");
      if (existing) {
        if (!existing.isDemonstration) {
          console.warn(
            `[DARBAAR Demo Seed] Skipping '${demo.slug}': genuine asset exists with same slug.`
          );
        }
        skipped += 1;
        continue;
      }

      const { _id: _ignoredId, createdAt: _ignoredCreatedAt, ...insertPayload } = demo;
      await Asset.create({
        ...insertPayload,
        isDemonstration: true,
      });
      inserted += 1;
    }

    console.log(
      `[DARBAAR Demo Seed] Completed safely. Inserted: ${inserted}, Skipped existing: ${skipped}.`
    );
    process.exit(0);
  } catch (err: any) {
    console.error("[DARBAAR Demo Seed] Error:", err?.message || err);
    process.exit(1);
  }
}

seedDemonstrationCatalog();
