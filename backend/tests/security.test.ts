import { before, after, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { PassThrough } from "node:stream";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// Configure test environment BEFORE loading app & route-level rate limiters
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-suite-strong-jwt-secret-min-32-chars-2026-darbaar";
process.env.COOKIE_SECRET = "test-suite-strong-cookie-secret-2026";
process.env.RATE_LIMIT_AUTH_MAX = "5";
process.env.RATE_LIMIT_OTP_MAX = "5";
process.env.RATE_LIMIT_ENQUIRY_MAX = "5";
process.env.CORS_ORIGIN = "http://localhost:3001,https://project-darbaar.vercel.app";

const { createApp } = require("../src/app");
const { validateProductionEnv, getJwtSecret } = require("../src/config/env");
const { User } = require("../src/models/User");
const { Asset } = require("../src/models/Asset");
const { Enquiry } = require("../src/models/Enquiry");
const { Collection } = require("../src/models/Collection");
const { AuditLog } = require("../src/models/AuditLog");
const { emailService } = require("../src/services/email.service");

const STRONG_PASS = "Darbaar!Vault2026";
const VALID_OBJECT_ID = new mongoose.Types.ObjectId().toString();
const VALID_ASSET_ID = new mongoose.Types.ObjectId().toString();
const VALID_ADMIN_ID = new mongoose.Types.ObjectId().toString();
const VALID_CLIENT_ID = new mongoose.Types.ObjectId().toString();

function makeHmac(raw: string): string {
  return crypto.createHmac("sha256", getJwtSecret()).update(raw).digest("hex");
}

function makeChainQuery<T>(resolvedValue: T) {
  const query: any = {
    select: () => query,
    sort: () => query,
    limit: () => query,
    skip: () => query,
    populate: () => query,
    then: (resolve: (v: T) => any, reject?: (e: any) => any) =>
      Promise.resolve(resolvedValue).then(resolve, reject),
  };
  return query;
}

describe("DARBAAR Phase A Security & Data Integrity Suite", () => {
  let app: any;
  let ipCounter = 10;

  function uniqueIp(): string {
    ipCounter += 1;
    return `198.51.100.${ipCounter}`;
  }

  async function apiRequest(
    urlPath: string,
    options: {
      method?: string;
      body?: any;
      headers?: Record<string, string>;
      ip?: string;
    } = {}
  ): Promise<{
    status: number;
    headers: { get: (name: string) => string | null };
    json: any;
    text: string;
  }> {
    return new Promise((resolve, reject) => {
      const ip = options.ip || uniqueIp();
      const rawBody = options.body !== undefined ? JSON.stringify(options.body) : undefined;
      const headers: Record<string, string> = {
        "x-forwarded-for": ip,
        host: "localhost:5001",
      };

      if (rawBody !== undefined) {
        headers["content-type"] = "application/json";
        headers["content-length"] = String(Buffer.byteLength(rawBody));
      }
      if (options.headers) {
        for (const [k, v] of Object.entries(options.headers)) {
          headers[k.toLowerCase()] = v;
        }
      }

      const req: any = new PassThrough();
      req.method = options.method || "GET";
      req.url = urlPath;
      req.originalUrl = urlPath;
      req.headers = headers;
      req.httpVersion = "1.1";
      req.httpVersionMajor = 1;
      req.httpVersionMinor = 1;
      req.socket = { remoteAddress: ip, encrypted: false };
      req.connection = req.socket;

      const res: any = new http.ServerResponse(req);
      const chunks: Buffer[] = [];

      res.write = (chunk: any, encoding?: any, cb?: any) => {
        if (chunk) {
          chunks.push(
            Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), typeof encoding === "string" ? (encoding as BufferEncoding) : "utf8")
          );
        }
        if (typeof encoding === "function") encoding();
        else if (typeof cb === "function") cb();
        return true;
      };

      res.end = (chunk?: any, encoding?: any, cb?: any) => {
        if (chunk && typeof chunk !== "function") {
          chunks.push(
            Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), typeof encoding === "string" ? (encoding as BufferEncoding) : "utf8")
          );
        }
        if (typeof chunk === "function") chunk();
        else if (typeof encoding === "function") encoding();
        else if (typeof cb === "function") cb();

        const text = Buffer.concat(chunks).toString("utf8");
        let json: any = null;
        try {
          json = text ? JSON.parse(text) : null;
        } catch {
          json = { raw: text };
        }

        const headerBag = res.getHeaders();
        resolve({
          status: res.statusCode,
          headers: {
            get: (name: string) => {
              const val = headerBag[name.toLowerCase()];
              if (val === undefined) return null;
              return Array.isArray(val) ? val.join(", ") : String(val);
            },
          },
          json,
          text,
        });
        return res;
      };

      app(req, res, (err: any) => {
        if (err) reject(err);
      });

      if (rawBody !== undefined) {
        req.push(Buffer.from(rawBody));
      }
      req.push(null);
    });
  }

  before(async () => {
    app = createApp();
  });

  after(async () => {
    mock.restoreAll();
  });

  beforeEach(() => {
    mock.restoreAll();
    // Silence email sending in all tests
    mock.method(emailService, "sendRegistrationOtp", async () => {});
    mock.method(emailService, "notifyNewEnquiry", async () => {});
    mock.method(emailService, "sendCustomerEnquiryConfirmation", async () => {});
    mock.method(emailService, "sendPasswordResetEmail", async () => {});
    // Default non-failing AuditLog stub
    mock.method(AuditLog, "create", async (doc: any) => ({ _id: new mongoose.Types.ObjectId(), ...doc }));
  });

  it("1. Client cannot register as admin", async () => {
    let createdDoc: any = null;
    mock.method(User, "findOne", async () => null);
    mock.method(User, "create", async (doc: any) => {
      createdDoc = doc;
      return { _id: VALID_CLIENT_ID, ...doc };
    });

    const res = await apiRequest("/api/auth/register", {
      method: "POST",
      body: {
        fullName: "Attacker Admin",
        email: "attacker.admin@example.com",
        password: STRONG_PASS,
        role: "admin",
      },
    });

    assert.ok(res.status === 400 || res.status === 403, `Expected 400 or 403, got ${res.status}`);
    assert.equal(res.json.success, false);
    assert.equal(createdDoc, null);
  });

  it("2. Client cannot register as advisor", async () => {
    mock.method(User, "findOne", async () => null);
    const res = await apiRequest("/api/auth/register", {
      method: "POST",
      body: {
        fullName: "Attacker Advisor",
        email: "attacker.advisor@example.com",
        password: STRONG_PASS,
        role: "advisor",
      },
    });

    assert.ok(res.status === 400 || res.status === 403, `Expected 400 or 403, got ${res.status}`);
    assert.equal(res.json.success, false);
  });

  it("3. Client cannot register as dealer", async () => {
    mock.method(User, "findOne", async () => null);
    const res = await apiRequest("/api/auth/register", {
      method: "POST",
      body: {
        fullName: "Attacker Dealer",
        email: "attacker.dealer@example.com",
        password: STRONG_PASS,
        role: "dealer",
      },
    });

    assert.ok(res.status === 400 || res.status === 403, `Expected 400 or 403, got ${res.status}`);
    assert.equal(res.json.success, false);
  });

  it("4. Unauthorized users cannot modify roles", async () => {
    const unauth = await apiRequest(`/api/admin/users/${VALID_OBJECT_ID}/permissions`, {
      method: "PATCH",
      body: { role: "admin" },
    });
    assert.equal(unauth.status, 401);

    const clientUser = {
      _id: VALID_CLIENT_ID,
      email: "client@example.com",
      fullName: "Client Collector",
      role: "client",
      isEmailVerified: true,
    };
    mock.method(User, "findById", () => makeChainQuery(clientUser));
    const clientToken = jwt.sign({ id: VALID_CLIENT_ID, role: "client" }, getJwtSecret(), {
      expiresIn: "1h",
    });

    const forbidden = await apiRequest(`/api/admin/users/${VALID_OBJECT_ID}/permissions`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { role: "admin" },
    });
    assert.equal(forbidden.status, 403);
  });

  it("5. OTP expires correctly", async () => {
    const email = "expired.otp@example.com";
    const userDoc: any = {
      _id: VALID_CLIENT_ID,
      email,
      isEmailVerified: false,
      emailVerificationOtpHash: makeHmac(`${email}:123456`),
      emailVerificationOtpExpires: new Date(Date.now() - 60 * 1000),
      emailVerificationAttempts: 0,
      save: async () => userDoc,
    };
    mock.method(User, "findOne", () => makeChainQuery(userDoc));

    const res = await apiRequest("/api/auth/verify-otp", {
      method: "POST",
      body: { email, otp: "123456" },
    });

    assert.equal(res.status, 400);
    assert.match(res.json.error, /expired/i);
    assert.equal(userDoc.emailVerificationOtpHash, undefined);
  });

  it("6. OTP cannot be reused", async () => {
    const email = "replay.otp@example.com";
    const userDoc: any = {
      _id: VALID_CLIENT_ID,
      email,
      fullName: "Patron User",
      role: "client",
      isKycVerified: false,
      preferredCurrency: "INR",
      isEmailVerified: false,
      emailVerificationOtpHash: makeHmac(`${email}:654321`),
      emailVerificationOtpExpires: new Date(Date.now() + 5 * 60 * 1000),
      emailVerificationAttempts: 0,
      save: async () => userDoc,
    };
    mock.method(User, "findOne", () => makeChainQuery(userDoc));

    const first = await apiRequest("/api/auth/verify-otp", {
      method: "POST",
      body: { email, otp: "654321" },
    });
    assert.equal(first.status, 200);
    assert.equal(first.json.success, true);
    assert.equal(userDoc.emailVerificationOtpHash, undefined);
    assert.equal(userDoc.isEmailVerified, true);

    const second = await apiRequest("/api/auth/verify-otp", {
      method: "POST",
      body: { email, otp: "654321" },
    });
    assert.equal(second.status, 400);
    assert.equal(second.json.success, false);
  });

  it("7. OTP attempt limits work", async () => {
    const email = "brute.otp@example.com";
    const userDoc: any = {
      _id: VALID_CLIENT_ID,
      email,
      isEmailVerified: false,
      emailVerificationOtpHash: makeHmac(`${email}:999999`),
      emailVerificationOtpExpires: new Date(Date.now() + 5 * 60 * 1000),
      emailVerificationAttempts: 0,
      save: async () => userDoc,
    };
    mock.method(User, "findOne", () => makeChainQuery(userDoc));

    for (let attempt = 1; attempt <= 4; attempt++) {
      const res = await apiRequest("/api/auth/verify-otp", {
        method: "POST",
        body: { email, otp: "111111" },
      });
      assert.equal(res.status, 400);
    }

    const fifth = await apiRequest("/api/auth/verify-otp", {
      method: "POST",
      body: { email, otp: "111111" },
    });
    assert.equal(fifth.status, 429);
    assert.equal(userDoc.emailVerificationOtpHash, undefined);
  });

  it("8. Rate limiting works", async () => {
    mock.method(User, "findOne", () => makeChainQuery(null));
    const fixedIp = "203.0.113.77";

    let lastStatus = 0;
    for (let i = 0; i < 6; i++) {
      const res = await apiRequest("/api/auth/login", {
        method: "POST",
        ip: fixedIp,
        body: { email: "nobody@example.com", password: "wrong-password" },
      });
      lastStatus = res.status;
      if (i < 5) {
        assert.notEqual(res.status, 429);
      }
    }

    assert.equal(lastStatus, 429);
  });

  it("9. Invalid JWT secrets prevent production startup", () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevJwt = process.env.JWT_SECRET;
    const prevCookie = process.env.COOKIE_SECRET;
    const prevMongo = process.env.MONGODB_URI;

    try {
      process.env.NODE_ENV = "production";
      process.env.MONGODB_URI = "mongodb+srv://user:pass@cluster.example.net/db";
      process.env.COOKIE_SECRET = "valid-strong-cookie-secret-12345678";
      process.env.JWT_SECRET = "darbaar_luxury_ultra_secure_jwt_secret_key_2026";

      assert.throws(() => validateProductionEnv(), /Security Startup Failure/i);

      process.env.JWT_SECRET = "too-short";
      assert.throws(() => createApp(), /Security Startup Failure/i);
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
      process.env.JWT_SECRET = prevJwt;
      process.env.COOKIE_SECRET = prevCookie;
      process.env.MONGODB_URI = prevMongo;
    }
  });

  it("10. Unauthorized CORS origins are rejected", async () => {
    const blocked = await apiRequest("/api/health", {
      headers: { Origin: "https://malicious-phishing-site.invalid" },
    });
    assert.equal(blocked.status, 403);
    assert.equal(blocked.headers.get("access-control-allow-origin"), null);

    const allowed = await apiRequest("/api/health", {
      headers: { Origin: "https://project-darbaar.vercel.app" },
    });
    assert.equal(allowed.status, 200);
    assert.equal(
      allowed.headers.get("access-control-allow-origin"),
      "https://project-darbaar.vercel.app"
    );
  });

  it("11. Failed enquiries never return fake success", async () => {
    mock.method(Enquiry, "create", async () => {
      throw new Error("Database connection lost");
    });

    const res = await apiRequest("/api/enquiries", {
      method: "POST",
      body: {
        fullName: "Honest Failure Test",
        email: "patron@example.com",
        message: "Testing error propagation",
      },
    });

    assert.equal(res.status, 500);
    assert.equal(res.json.success, false);
    assert.equal(res.json.enquiry, undefined);

    // Verify frontend forms also removed catch-block fake successes and DRB- fallbacks
    const modalPath = path.resolve(__dirname, "../../frontend/components/InquiryModal.tsx");
    const contactPath = path.resolve(__dirname, "../../frontend/app/contact/page.tsx");
    const modalSrc = fs.readFileSync(modalPath, "utf8");
    const contactSrc = fs.readFileSync(contactPath, "utf8");

    assert.equal(modalSrc.includes('setReferenceCode("DRB-'), false);
    assert.equal(contactSrc.includes("Enquiry submission fallback"), false);
  });

  it("12. Enquiry references originate from backend persistence", async () => {
    const persistedId = new mongoose.Types.ObjectId("66c0cafe1234567890abcdef");
    mock.method(Enquiry, "create", async (doc: any) => ({
      _id: persistedId,
      inquiryType: doc.inquiryType || "Acquisition",
      status: doc.status || "pending",
      preferredSalon: doc.preferredSalon || "Geneva",
      assetTitle: doc.assetTitle,
      message: doc.message,
      createdAt: new Date("2026-12-01T00:00:00Z"),
    }));

    const res = await apiRequest("/api/enquiries", {
      method: "POST",
      body: {
        fullName: "Patron Collector",
        email: "collector@example.com",
        preferredSalon: "Geneva",
        inquiryType: "Acquisition",
        message: "Request dossier",
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.json.success, true);
    assert.equal(res.json.enquiry.referenceNumber, "90ABCDEF");
    assert.equal(String(res.json.enquiry.id), persistedId.toString());
  });

  it("13. Audit logs are persisted correctly with required entityType", async () => {
    const capturedLogs: any[] = [];
    mock.method(AuditLog, "create", async (doc: any) => {
      assert.ok(doc.action, "AuditLog requires action");
      assert.ok(doc.entityType, "AuditLog requires entityType");
      assert.ok(doc.timestamp instanceof Date, "AuditLog requires timestamp");
      capturedLogs.push(doc);
      return { _id: new mongoose.Types.ObjectId(), ...doc };
    });

    const persistedId = new mongoose.Types.ObjectId();
    mock.method(Enquiry, "create", async (doc: any) => ({
      _id: persistedId,
      inquiryType: "Acquisition",
      status: "pending",
      preferredSalon: "Geneva",
      message: doc.message,
      createdAt: new Date(),
    }));

    const res = await apiRequest("/api/enquiries", {
      method: "POST",
      body: {
        fullName: "Audit Check Patron",
        email: "audit@example.com",
        message: "Testing audit persistence",
      },
    });

    assert.equal(res.status, 201);
    assert.equal(capturedLogs.length, 1);
    assert.equal(capturedLogs[0].action, "ENQUIRY_CREATED");
    assert.equal(capturedLogs[0].entityType, "Enquiry");
    assert.equal(capturedLogs[0].entityId, persistedId.toString());
  });

  it("14. Invalid asset updates are rejected", async () => {
    const adminUser = {
      _id: VALID_ADMIN_ID,
      email: "admin@darbaar.luxury",
      fullName: "DARBAAR Admin",
      role: "admin",
      isEmailVerified: true,
    };
    mock.method(User, "findById", () => makeChainQuery(adminUser));
    let updateCalled = false;
    mock.method(Asset, "findByIdAndUpdate", async () => {
      updateCalled = true;
      return null;
    });

    const adminToken = jwt.sign({ id: VALID_ADMIN_ID, role: "admin" }, getJwtSecret(), {
      expiresIn: "1h",
    });

    const operatorInject = await apiRequest(`/api/assets/${VALID_ASSET_ID}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { $set: { title: "Hacked" }, unknownField: "nope" },
    });
    assert.equal(operatorInject.status, 400);

    const negativePrice = await apiRequest(`/api/assets/${VALID_ASSET_ID}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { valuationMinUSD: -500 },
    });
    assert.equal(negativePrice.status, 400);
    assert.equal(updateCalled, false);
  });

  it("15. Client cannot manipulate collection valuation", async () => {
    const clientUser = {
      _id: VALID_CLIENT_ID,
      email: "collector@example.com",
      fullName: "Trusted Collector",
      role: "client",
      isEmailVerified: true,
    };
    mock.method(User, "findById", () => makeChainQuery(clientUser));
    mock.method(Asset, "findById", () =>
      makeChainQuery({
        _id: new mongoose.Types.ObjectId(VALID_ASSET_ID),
        title: "Historic Mewar Miniature",
        valuationMinUSD: 100000,
        valuationMaxUSD: 200000,
      })
    );
    mock.method(Asset, "find", () =>
      makeChainQuery([
        {
          _id: new mongoose.Types.ObjectId(VALID_ASSET_ID),
          valuationMinUSD: 100000,
          valuationMaxUSD: 200000,
        },
      ])
    );

    const collectionDoc: any = {
      _id: new mongoose.Types.ObjectId(),
      userId: new mongoose.Types.ObjectId(VALID_CLIENT_ID),
      title: "My Private Vault Portfolio",
      isPrivate: true,
      assetIds: [],
      totalEstimatedValueUSD: 0,
      save: async () => collectionDoc,
    };
    mock.method(Collection, "findOne", async () => collectionDoc);

    const clientToken = jwt.sign({ id: VALID_CLIENT_ID, role: "client" }, getJwtSecret(), {
      expiresIn: "1h",
    });

    const res = await apiRequest("/api/collections/items", {
      method: "POST",
      headers: { Authorization: `Bearer ${clientToken}` },
      body: {
        assetId: VALID_ASSET_ID,
        estimatedValueUSD: 999999999,
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.json.collection.totalEstimatedValueUSD, 150000);
  });

  it("16. Password hashes never appear in API responses", async () => {
    const passwordHash = await bcrypt.hash(STRONG_PASS, 10);
    const adminUser: any = {
      _id: new mongoose.Types.ObjectId(VALID_ADMIN_ID),
      fullName: "Master Curator",
      email: "curator@darbaar.luxury",
      passwordHash,
      emailVerificationOtpHash: "secret-otp-hash",
      passwordResetTokenHash: "secret-reset-hash",
      role: "admin",
      isKycVerified: true,
      isEmailVerified: true,
      preferredCurrency: "USD",
      comparePassword: (candidate: string) => bcrypt.compare(candidate, passwordHash),
    };

    mock.method(User, "findOne", () => makeChainQuery(adminUser));
    mock.method(User, "findById", () =>
      makeChainQuery({
        _id: adminUser._id,
        fullName: adminUser.fullName,
        email: adminUser.email,
        role: adminUser.role,
        isKycVerified: adminUser.isKycVerified,
        isEmailVerified: adminUser.isEmailVerified,
        preferredCurrency: adminUser.preferredCurrency,
      })
    );
    mock.method(User, "find", () =>
      makeChainQuery([
        {
          _id: adminUser._id,
          fullName: adminUser.fullName,
          email: adminUser.email,
          role: adminUser.role,
          isKycVerified: adminUser.isKycVerified,
          isEmailVerified: adminUser.isEmailVerified,
          preferredCurrency: adminUser.preferredCurrency,
        },
      ])
    );

    const loginRes = await apiRequest("/api/auth/login", {
      method: "POST",
      body: { email: adminUser.email, password: STRONG_PASS },
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.text.includes("passwordHash"), false);
    assert.equal(loginRes.text.includes(passwordHash), false);
    assert.equal(loginRes.text.includes("emailVerificationOtpHash"), false);
    assert.equal(loginRes.text.includes("passwordResetTokenHash"), false);

    const token = loginRes.json.token;

    const meRes = await apiRequest("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.text.includes("passwordHash"), false);

    const usersRes = await apiRequest("/api/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.text.includes("passwordHash"), false);
    assert.equal(usersRes.text.includes(passwordHash), false);
  });
});
