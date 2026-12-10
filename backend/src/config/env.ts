import crypto from "crypto";

const WEAK_SECRET_LITERALS = new Set([
  "darbaar-secret",
  "darbaar_luxury_ultra_secure_jwt_secret_key_2026",
  "your_locally_generated_64_byte_crypto_hex_secret",
  "your_locally_generated_cookie_salt_secret",
  "secret",
  "changeme",
]);

// Ephemeral per-process fallback used ONLY in non-production environments when env vars are unset
const EPHEMERAL_DEV_JWT_SECRET = crypto.randomBytes(48).toString("hex");
const EPHEMERAL_DEV_COOKIE_SECRET = crypto.randomBytes(32).toString("hex");

export function isProductionEnv(): boolean {
  return process.env.NODE_ENV === "production";
}

export function isValidSecret(value: string | undefined, minLength = 32): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed.length < minLength) return false;
  if (WEAK_SECRET_LITERALS.has(trimmed)) return false;
  return true;
}

export function validateProductionEnv(): void {
  if (!isProductionEnv()) return;

  const missingOrWeak: string[] = [];

  if (!process.env.MONGODB_URI || !process.env.MONGODB_URI.trim()) {
    missingOrWeak.push("MONGODB_URI");
  }
  if (!isValidSecret(process.env.JWT_SECRET, 32)) {
    missingOrWeak.push("JWT_SECRET (minimum 32 random characters, non-placeholder)");
  }
  if (!isValidSecret(process.env.COOKIE_SECRET, 16)) {
    missingOrWeak.push("COOKIE_SECRET (minimum 16 random characters, non-placeholder)");
  }

  if (missingOrWeak.length > 0) {
    throw new Error(
      `[DARBAAR Security Startup Failure] Missing or weak required production environment variables: ${missingOrWeak.join(", ")}`
    );
  }
}

export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (isProductionEnv()) {
    if (!isValidSecret(configured, 32)) {
      throw new Error(
        "[DARBAAR Security] Invalid or missing JWT_SECRET in production environment."
      );
    }
    return configured!;
  }
  if (configured && isValidSecret(configured, 16)) {
    return configured;
  }
  return EPHEMERAL_DEV_JWT_SECRET;
}

export function getCookieSecret(): string {
  const configured = process.env.COOKIE_SECRET?.trim();
  if (isProductionEnv()) {
    if (!isValidSecret(configured, 16)) {
      throw new Error(
        "[DARBAAR Security] Invalid or missing COOKIE_SECRET in production environment."
      );
    }
    return configured!;
  }
  if (configured && !WEAK_SECRET_LITERALS.has(configured)) {
    return configured;
  }
  return EPHEMERAL_DEV_COOKIE_SECRET;
}

export function getAllowedOrigins(): string[] {
  const configured = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const productionDefaults = ["https://project-darbaar.vercel.app"];
  if (isProductionEnv()) {
    return Array.from(new Set([...productionDefaults, ...configured]));
  }

  const devDefaults = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3030",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3030",
  ];
  return Array.from(new Set([...productionDefaults, ...devDefaults, ...configured]));
}
