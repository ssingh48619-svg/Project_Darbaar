import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import { getAllowedOrigins, getCookieSecret, validateProductionEnv } from "./config/env";

// Route Imports
import authRoutes from "./routes/auth.routes";
import assetRoutes from "./routes/asset.routes";
import enquiryRoutes from "./routes/enquiry.routes";
import advisoryRoutes from "./routes/advisory.routes";
import collectionRoutes from "./routes/collection.routes";
import adminRoutes from "./routes/admin.routes";
import uploadRoutes from "./routes/upload.routes";
import consignmentRoutes from "./routes/consignment.routes";
import valuationRoutes from "./routes/valuation.routes";
import documentRoutes from "./routes/document.routes";

export function createApp(): Application {
  validateProductionEnv();

  const app: Application = express();

  // Trust proxy headers on Vercel / Cloud load balancers for accurate rate limiting & IP logging
  app.set("trust proxy", 1);

  // Security headers & strict explicit CORS allowlist
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }
        const allowed = getAllowedOrigins();
        if (allowed.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("CORS_ORIGIN_FORBIDDEN"));
      },
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  // Parsing & Logging
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(cookieParser(getCookieSecret()));
  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  // Health and System Check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "operational",
      house: "DARBAAR",
      tagline: "Where Heritage Meets Rarity",
      timestamp: new Date().toISOString(),
    });
  });

  // REST API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/assets", assetRoutes);
  app.use("/api/enquiries", enquiryRoutes);
  app.use("/api/advisory", advisoryRoutes);
  app.use("/api/collections", collectionRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/upload", uploadRoutes);
  app.use("/api/consignments", consignmentRoutes);
  app.use("/api/valuations", valuationRoutes);
  app.use("/api/documents", documentRoutes);

  // 404 Handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: "The requested resource does not exist.",
    });
  });

  // Global Error Handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err.message === "CORS_ORIGIN_FORBIDDEN") {
      res.status(403).json({
        success: false,
        error: "Origin not permitted by CORS policy.",
      });
      return;
    }

    if (process.env.NODE_ENV !== "test") {
      console.error("[DARBAAR API Error]:", err.message);
    }
    res.status(500).json({
      success: false,
      error: "Internal Advisory Service Error",
      message: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  });

  return app;
}

let defaultApp: Application | null = null;
export function getDefaultApp(): Application {
  if (!defaultApp) {
    defaultApp = createApp();
  }
  return defaultApp;
}
