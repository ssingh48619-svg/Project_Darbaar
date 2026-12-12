import { before, after, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { PassThrough } from "node:stream";
import fs from "node:fs";
import path from "node:path";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-suite-strong-jwt-secret-min-32-chars-2026-darbaar";
process.env.COOKIE_SECRET = "test-suite-strong-cookie-secret-2026";
process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
process.env.CLOUDINARY_API_KEY = "test-key";
process.env.CLOUDINARY_API_SECRET = "test-secret";

const { createApp } = require("../src/app");
const { getJwtSecret } = require("../src/config/env");
const { User } = require("../src/models/User");
const { Consignment } = require("../src/models/Consignment");
const { Valuation } = require("../src/models/Valuation");
const { SecureDocument } = require("../src/models/SecureDocument");
const { Asset } = require("../src/models/Asset");
const { AuditLog } = require("../src/models/AuditLog");
const { Enquiry } = require("../src/models/Enquiry");
const { AdvisoryRequest } = require("../src/models/AdvisoryRequest");
const { Collection } = require("../src/models/Collection");
const { emailService } = require("../src/services/email.service");
const { cloudinary } = require("../src/config/cloudinary");

const SELLER_ID = new mongoose.Types.ObjectId().toString();
const OTHER_USER_ID = new mongoose.Types.ObjectId().toString();
const ADVISOR_ID = new mongoose.Types.ObjectId().toString();
const ADMIN_ID = new mongoose.Types.ObjectId().toString();

function makeToken(id: string, role: string): string {
  return jwt.sign({ id, role }, getJwtSecret(), { expiresIn: "1h" });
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

describe("DARBAAR Phase D Consignment, Valuation, Documents & Operations Suite", () => {
  let app: any;
  let ipCounter = 50;

  function nextIp(): string {
    ipCounter += 1;
    return `198.51.101.${ipCounter}`;
  }

  async function apiRequest(
    urlPath: string,
    options: {
      method?: string;
      body?: any;
      rawBody?: Buffer;
      contentType?: string;
      headers?: Record<string, string>;
    } = {}
  ): Promise<{ status: number; json: any; text: string }> {
    return new Promise((resolve, reject) => {
      const payload =
        options.rawBody !== undefined
          ? options.rawBody
          : options.body !== undefined
          ? Buffer.from(JSON.stringify(options.body))
          : undefined;

      const headers: Record<string, string> = {
        "x-forwarded-for": nextIp(),
        host: "localhost:5001",
      };
      if (payload !== undefined) {
        headers["content-type"] = options.contentType || "application/json";
        headers["content-length"] = String(payload.length);
      }
      if (options.headers) {
        for (const [k, v] of Object.entries(options.headers)) {
          headers[k.toLowerCase()] = v;
        }
      }

      const reqSocket = new PassThrough() as any;
      reqSocket.remoteAddress = nextIp();
      const req = new http.IncomingMessage(reqSocket);
      req.method = options.method || "GET";
      req.url = urlPath;
      req.headers = headers;

      const resSocket = new PassThrough();
      const chunks: Buffer[] = [];
      resSocket.on("data", (c) => chunks.push(Buffer.from(c)));
      const res = new http.ServerResponse(req);
      res.assignSocket(resSocket as any);

      res.on("finish", () => {
        const rawText = Buffer.concat(chunks).toString("utf8");
        const splitIdx = rawText.indexOf("\r\n\r\n");
        const bodyText = splitIdx >= 0 ? rawText.slice(splitIdx + 4) : rawText;
        let parsed: any = null;
        try {
          parsed = JSON.parse(bodyText);
        } catch {
          parsed = null;
        }
        resolve({ status: res.statusCode, json: parsed, text: bodyText });
      });

      app(req, res);
      if (options.rawBody !== undefined) {
        setImmediate(() => {
          (req as any).complete = true;
          if (payload !== undefined) req.push(payload);
          req.push(null);
        });
      } else {
        if (payload !== undefined) {
          req.push(payload);
        }
        req.push(null);
      }
    });
  }

  function buildMultipartBody(params: {
    fieldName: string;
    filename: string;
    mimeType: string;
    fileBytes: Buffer;
    extraFields?: Record<string, string>;
  }): { body: Buffer; contentType: string } {
    const boundary = `----DarbaarBoundary${Date.now()}`;
    const parts: Buffer[] = [];

    if (params.extraFields) {
      for (const [k, v] of Object.entries(params.extraFields)) {
        parts.push(
          Buffer.from(
            `--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`
          )
        );
      }
    }

    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${params.fieldName}"; filename="${params.filename}"\r\nContent-Type: ${params.mimeType}\r\n\r\n`
      )
    );
    parts.push(params.fileBytes);
    parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));

    return {
      body: Buffer.concat(parts),
      contentType: `multipart/form-data; boundary=${boundary}`,
    };
  }

  const usersById: Record<string, any> = {
    [SELLER_ID]: {
      _id: new mongoose.Types.ObjectId(SELLER_ID),
      fullName: "Rajputana Estate Seller",
      email: "seller@example.com",
      role: "dealer",
      isKycVerified: false,
      isEmailVerified: true,
      preferredCurrency: "INR",
      preferredSalon: "Mumbai",
      save: async () => {},
    },
    [OTHER_USER_ID]: {
      _id: new mongoose.Types.ObjectId(OTHER_USER_ID),
      fullName: "Other Collector",
      email: "other@example.com",
      role: "client",
      isKycVerified: false,
      isEmailVerified: true,
      preferredCurrency: "USD",
      preferredSalon: "Geneva",
      save: async () => {},
    },
    [ADVISOR_ID]: {
      _id: new mongoose.Types.ObjectId(ADVISOR_ID),
      fullName: "Senior Advisor",
      email: "advisor@darbaar.test",
      role: "advisor",
      isKycVerified: true,
      isEmailVerified: true,
      preferredCurrency: "USD",
      preferredSalon: "London",
      save: async () => {},
    },
    [ADMIN_ID]: {
      _id: new mongoose.Types.ObjectId(ADMIN_ID),
      fullName: "Master Admin",
      email: "admin@darbaar.test",
      role: "admin",
      isKycVerified: true,
      isEmailVerified: true,
      preferredCurrency: "USD",
      preferredSalon: "Geneva",
      save: async () => {},
    },
  };

  let auditEvents: any[] = [];

  before(() => {
    app = createApp();
  });

  beforeEach(() => {
    mock.restoreAll();
    auditEvents = [];

    mock.method(User, "findById", (id: any) =>
      makeChainQuery(usersById[String(id)] || null)
    );
    mock.method(AuditLog, "create", async (payload: any) => {
      auditEvents.push(payload);
      return { _id: new mongoose.Types.ObjectId(), ...payload };
    });
    mock.method(emailService, "sendConsignmentSubmitted", async () => true);
    mock.method(emailService, "sendDocumentationRequested", async () => true);
    mock.method(emailService, "sendConsignmentStatusUpdated", async () => true);
    mock.method(emailService, "sendValuationProposalCreated", async () => true);
    mock.method(emailService, "sendValuationDecisionNotification", async () => true);
    mock.method(emailService, "sendEnquiryStatusUpdated", async () => true);
  });

  after(() => {
    mock.restoreAll();
  });

  const validConsignmentPayload = {
    assetTitle: "Udaipur Court Darbar Folio",
    category: "fine-art",
    makerOrArtist: "Mewar Atelier",
    description: "Opaque watercolor and gold leaf on hand-burnished wasli paper.",
    acquisitionDate: "Family collection since 1984",
    estimatedValue: 65000,
    currency: "USD",
    condition: "Minor edge toning, intact gold border",
    provenanceSummary: "Acquired by grandfather in Jaipur in 1984; family archive note available.",
    ownershipDeclared: true,
    preferredContact: {
      fullName: "Rajputana Estate Seller",
      email: "seller@example.com",
      phone: "+91 9800000001",
      preferredMethod: "email",
    },
    preferredLocation: "Mumbai",
  };

  it("1. Authenticated seller can save a draft consignment and gets server reference", async () => {
    mock.method(Consignment, "findOne", () => makeChainQuery(null));
    mock.method(Consignment, "create", async (doc: any) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
    }));

    const res = await apiRequest("/api/consignments", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: { ...validConsignmentPayload, submitImmediately: false },
    });

    assert.equal(res.status, 201);
    assert.equal(res.json.success, true);
    assert.equal(res.json.consignment.status, "Draft");
    assert.match(res.json.consignment.referenceNumber, /^DAR-CON-[A-F0-9]{8}$/);
    assert.equal(res.json.consignment.statusHistory.length, 1);
    assert.ok(auditEvents.some((e) => e.action === "CONSIGNMENT_DRAFT_SAVED"));
  });

  it("2. Authenticated seller can submit a consignment; email failure does NOT undo submission", async () => {
    mock.method(Consignment, "findOne", () => makeChainQuery(null));
    mock.method(Consignment, "create", async (doc: any) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
    }));
    mock.method(emailService, "sendConsignmentSubmitted", async () => false);

    const res = await apiRequest("/api/consignments", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: { ...validConsignmentPayload, submitImmediately: true },
    });

    assert.equal(res.status, 201);
    assert.equal(res.json.success, true);
    assert.equal(res.json.consignment.status, "Submitted");
    assert.equal(res.json.notificationSent, false);
    assert.ok(auditEvents.some((e) => e.action === "CONSIGNMENT_SUBMITTED"));
  });

  it("3. Unauthenticated consignment submission and invalid payload are rejected", async () => {
    const unauth = await apiRequest("/api/consignments", {
      method: "POST",
      body: validConsignmentPayload,
    });
    assert.equal(unauth.status, 401);

    const invalid = await apiRequest("/api/consignments", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: {
        assetTitle: "A",
        category: "invalid-cat",
        estimatedValue: -100,
        submitImmediately: true,
        ownershipDeclared: false,
      },
    });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.json.success, false);
  });

  it("4. Duplicate submissions via submissionToken and recent identical entry are handled safely", async () => {
    const existingDoc = {
      _id: new mongoose.Types.ObjectId(),
      referenceNumber: "DAR-CON-DUP00001",
      status: "Submitted",
      sellerId: new mongoose.Types.ObjectId(SELLER_ID),
    };

    mock.method(Consignment, "findOne", (q: any) =>
      makeChainQuery(q.submissionToken ? existingDoc : null)
    );

    const idempotentRes = await apiRequest("/api/consignments", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: {
        ...validConsignmentPayload,
        submissionToken: "token-idempotent-1234",
        submitImmediately: true,
      },
    });
    assert.equal(idempotentRes.status, 200);
    assert.equal(idempotentRes.json.duplicatePrevented, true);

    mock.method(Consignment, "findOne", () => makeChainQuery(existingDoc));
    const recentDupRes = await apiRequest("/api/consignments", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: { ...validConsignmentPayload, submitImmediately: true },
    });
    assert.equal(recentDupRes.status, 409);
  });

  it("5. Seller cannot approve/list their own asset & invalid lifecycle transitions are rejected", async () => {
    const conId = new mongoose.Types.ObjectId();
    let currentRecord: any = {
      _id: conId,
      referenceNumber: "DAR-CON-11112222",
      sellerId: new mongoose.Types.ObjectId(SELLER_ID),
      assetTitle: "Mewar Folio",
      category: "fine-art",
      makerOrArtist: "Mewar",
      description: "Test description",
      condition: "Good",
      provenanceSummary: "Family archive",
      preferredContact: { fullName: "Seller", email: "seller@example.com" },
      status: "Under Review",
      statusHistory: [],
    };

    mock.method(Consignment, "findById", () => makeChainQuery(currentRecord));

    const selfApprove = await apiRequest(`/api/consignments/${conId}/status`, {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: { status: "Approved" },
    });
    assert.equal(selfApprove.status, 403);

    const invalidJump = await apiRequest(`/api/consignments/${conId}/status`, {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(ADMIN_ID, "admin")}` },
      body: { status: "Sold" },
    });
    assert.equal(invalidJump.status, 403);

    let pushedUpdate: any = null;
    mock.method(Consignment, "findOneAndUpdate", async (_q: any, update: any) => {
      pushedUpdate = update;
      return {
        ...currentRecord,
        status: "Verification Pending",
        statusHistory: [update.$push.statusHistory],
      };
    });

    const validTransition = await apiRequest(`/api/consignments/${conId}/status`, {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(ADVISOR_ID, "advisor")}` },
      body: { status: "Verification Pending", note: "Sent to specialist" },
    });
    assert.equal(validTransition.status, 200);
    assert.equal(validTransition.json.consignment.status, "Verification Pending");
    assert.equal(pushedUpdate.$push.statusHistory.previousStatus, "Under Review");
    assert.equal(pushedUpdate.$push.statusHistory.newStatus, "Verification Pending");
    assert.equal(pushedUpdate.$push.statusHistory.actorRole, "advisor");
  });

  it("6. Valuation proposal RBAC: advisor creates, unauthorized client blocked, seller decides without altering values, history preserved", async () => {
    const conId = new mongoose.Types.ObjectId();
    const valId = new mongoose.Types.ObjectId();

    const mockConsignment: any = {
      _id: conId,
      referenceNumber: "DAR-CON-VAL001",
      sellerId: new mongoose.Types.ObjectId(SELLER_ID),
      assetTitle: "Patek 2499 Study",
      category: "timepieces",
      preferredContact: { fullName: "Seller", email: "seller@example.com" },
      save: async () => {},
    };
    mock.method(Consignment, "findById", () => makeChainQuery(mockConsignment));

    const clientAttempt = await apiRequest("/api/valuations", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: {
        consignmentId: conId.toString(),
        min: 100000,
        max: 140000,
        currency: "USD",
        methodology: "Auction comps",
        specialistAssessmentStatus: "pending",
      },
    });
    assert.equal(clientAttempt.status, 403);

    let savedValuation: any = null;
    mock.method(Valuation, "create", async (doc: any) => {
      savedValuation = {
        _id: valId,
        ...doc,
        history: [...(doc.history || [])],
        save: async () => {},
      };
      return savedValuation;
    });

    const advisorCreate = await apiRequest("/api/valuations", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(ADVISOR_ID, "advisor")}` },
      body: {
        consignmentId: conId.toString(),
        min: 100000,
        max: 140000,
        currency: "USD",
        methodology: "Auction comps & case study",
        specialistAssessmentStatus: "pending",
      },
    });
    assert.equal(advisorCreate.status, 201);
    assert.equal(advisorCreate.json.valuation.history.length, 1);

    mock.method(Valuation, "findById", () => makeChainQuery(savedValuation));
    mock.method(Consignment, "findByIdAndUpdate", async () => mockConsignment);

    // Seller cannot pass min/max on decision endpoint (strict schema rejects)
    const tamperAttempt = await apiRequest(`/api/valuations/${valId}/decision`, {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: { decision: "accepted", min: 999999 },
    });
    assert.equal(tamperAttempt.status, 400);

    // Seller cannot call advisor PATCH endpoint to change range
    const sellerPatch = await apiRequest(`/api/valuations/${valId}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: { min: 999999 },
    });
    assert.equal(sellerPatch.status, 403);

    // Owning seller accepts proposal cleanly & history grows
    const sellerAccept = await apiRequest(`/api/valuations/${valId}/decision`, {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      body: { decision: "accepted", note: "Proceed with private placement." },
    });
    assert.equal(sellerAccept.status, 200);
    assert.equal(sellerAccept.json.valuation.sellerDecision, "accepted");
    assert.equal(sellerAccept.json.valuation.history.length, 2);
    assert.equal(sellerAccept.json.valuation.history[1].action, "seller_accepted");
    assert.ok(auditEvents.some((e) => e.action === "VALUATION_SELLER_DECISION"));
  });

  it("7. Private documents: rejects unauthenticated, IDOR, spoofed MIME/magic bytes, oversized files, and audits access", async () => {
    const docId = new mongoose.Types.ObjectId();

    const unauth = await apiRequest(`/api/documents/${docId}/access`);
    assert.equal(unauth.status, 401);

    // Spoofed executable disguised as .pdf
    const spoofed = buildMultipartBody({
      fieldName: "document",
      filename: "malicious.pdf",
      mimeType: "application/pdf",
      fileBytes: Buffer.from("MZ-not-a-real-pdf-payload"),
      extraFields: { documentType: "ownership" },
    });
    const badMagic = await apiRequest("/api/documents/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      rawBody: spoofed.body,
      contentType: spoofed.contentType,
    });
    assert.equal(badMagic.status, 400);
    assert.match(badMagic.json.error, /Invalid PDF signature/i);

    // Unsupported extension/MIME
    const badMime = buildMultipartBody({
      fieldName: "document",
      filename: "script.html",
      mimeType: "text/html",
      fileBytes: Buffer.from("<script>alert(1)</script>"),
      extraFields: { documentType: "ownership" },
    });
    const rejectedType = await apiRequest("/api/documents/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      rawBody: badMime.body,
      contentType: badMime.contentType,
    });
    assert.equal(rejectedType.status, 400);

    // Oversized upload (>10MB)
    const oversizedBuf = Buffer.concat([
      Buffer.from("%PDF-1.4\n"),
      Buffer.alloc(10 * 1024 * 1024 + 128, 0x41),
    ]);
    const bigMultipart = buildMultipartBody({
      fieldName: "document",
      filename: "huge.pdf",
      mimeType: "application/pdf",
      fileBytes: oversizedBuf,
      extraFields: { documentType: "ownership" },
    });
    const tooLarge = await apiRequest("/api/documents/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      rawBody: bigMultipart.body,
      contentType: bigMultipart.contentType,
    });
    assert.equal(tooLarge.status, 400);
    assert.match(tooLarge.json.error, /10MB/i);

    // Valid PDF upload mocked through Cloudinary authenticated stream
    mock.method(cloudinary.uploader, "upload_stream", (_opts: any, cb: any) => {
      const stream = new PassThrough();
      stream.on("finish", () => {
        cb(null, {
          public_id: "darbaar/private-documents/random-uuid.pdf",
          format: "pdf",
          bytes: 24,
        });
      });
      return stream;
    });
    mock.method(SecureDocument, "create", async (doc: any) => ({
      _id: docId,
      createdAt: new Date(),
      ...doc,
    }));

    const validPdf = buildMultipartBody({
      fieldName: "document",
      filename: "ownership_deed.pdf",
      mimeType: "application/pdf",
      fileBytes: Buffer.from("%PDF-1.7\n%ValidHeader\n"),
      extraFields: { documentType: "ownership" },
    });
    const uploadOk = await apiRequest("/api/documents/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
      rawBody: validPdf.body,
      contentType: validPdf.contentType,
    });
    assert.equal(uploadOk.status, 201);
    assert.equal(uploadOk.json.document.storageProvider, "cloudinary_authenticated");
    assert.equal(uploadOk.json.document.url, undefined);

    // IDOR check: another user cannot access owner's document
    const storedDoc = {
      _id: docId,
      documentKey: "rand-key-123",
      ownerId: new mongoose.Types.ObjectId(SELLER_ID),
      documentType: "ownership",
      originalFilename: "ownership_deed.pdf",
      mimeType: "application/pdf",
      extension: "pdf",
      sizeBytes: 24,
      storageProvider: "cloudinary_authenticated",
      storagePublicId: "darbaar/private-documents/random-uuid.pdf",
      storageFormat: "pdf",
      resourceType: "raw",
      uploadedByRole: "dealer",
      createdAt: new Date(),
    };
    mock.method(SecureDocument, "findOne", () => makeChainQuery(storedDoc));

    const idorAttempt = await apiRequest(`/api/documents/${docId}/access`, {
      headers: { Authorization: `Bearer ${makeToken(OTHER_USER_ID, "client")}` },
    });
    assert.equal(idorAttempt.status, 403);
    assert.ok(auditEvents.some((e) => e.action === "DOCUMENT_ACCESS_DENIED"));

    // Owner gets short-lived signed URL and access is audited
    mock.method(
      cloudinary.utils,
      "private_download_url",
      () => "https://api.cloudinary.com/v1_1/test-cloud/raw/authenticated/signed-token-120s"
    );
    const ownerAccess = await apiRequest(`/api/documents/${docId}/access`, {
      headers: { Authorization: `Bearer ${makeToken(SELLER_ID, "dealer")}` },
    });
    assert.equal(ownerAccess.status, 200);
    assert.equal(ownerAccess.json.expiresInSeconds, 120);
    assert.match(ownerAccess.json.accessUrl, /signed-token-120s/);
    assert.ok(auditEvents.some((e) => e.action === "DOCUMENT_ACCESSED"));
  });

  it("8. Dashboard user scoping, admin controls, filtered audit logs & profile role-escalation protection", async () => {
    // Client dashboard endpoints filter strictly by req.user._id
    let capturedConsignmentQuery: any = null;
    mock.method(Consignment, "find", (q: any) => {
      capturedConsignmentQuery = q;
      return makeChainQuery([]);
    });
    mock.method(Consignment, "countDocuments", async () => 0);

    const myConsignmentsRes = await apiRequest("/api/consignments/my", {
      headers: { Authorization: `Bearer ${makeToken(OTHER_USER_ID, "client")}` },
    });
    assert.equal(myConsignmentsRes.status, 200);
    assert.equal(String(capturedConsignmentQuery.sellerId), OTHER_USER_ID);

    // Non-admin/non-advisor cannot access admin consignment queue or audit logs
    const clientAdminQueue = await apiRequest("/api/consignments", {
      headers: { Authorization: `Bearer ${makeToken(OTHER_USER_ID, "client")}` },
    });
    assert.equal(clientAdminQueue.status, 403);

    const advisorAuditLogs = await apiRequest("/api/admin/audit-logs", {
      headers: { Authorization: `Bearer ${makeToken(ADVISOR_ID, "advisor")}` },
    });
    assert.equal(advisorAuditLogs.status, 403);

    // Admin overview & filtered audit logs use real database queries
    mock.method(Asset, "countDocuments", async () => 3);
    mock.method(Asset, "aggregate", async () => [{ totalMin: 100000, totalMax: 200000 }]);
    mock.method(Enquiry, "countDocuments", async () => 2);
    mock.method(AdvisoryRequest, "countDocuments", async () => 1);
    mock.method(User, "countDocuments", async () => 4);
    mock.method(Valuation, "countDocuments", async () => 1);
    mock.method(SecureDocument, "countDocuments", async () => 2);
    mock.method(AuditLog, "find", () =>
      makeChainQuery([{ _id: new mongoose.Types.ObjectId(), action: "CONSIGNMENT_SUBMITTED", entityType: "Consignment" }])
    );
    mock.method(AuditLog, "countDocuments", async () => 1);

    const overviewRes = await apiRequest("/api/admin/overview", {
      headers: { Authorization: `Bearer ${makeToken(ADMIN_ID, "admin")}` },
    });
    assert.equal(overviewRes.status, 200);
    assert.equal(overviewRes.json.stats.totalConsignments, 0);
    assert.equal(overviewRes.json.stats.totalValuations, 1);
    assert.equal(overviewRes.json.stats.totalDocuments, 2);

    const logsRes = await apiRequest(
      "/api/admin/audit-logs?action=CONSIGNMENT&entityType=Consignment",
      { headers: { Authorization: `Bearer ${makeToken(ADMIN_ID, "admin")}` } }
    );
    assert.equal(logsRes.status, 200);
    assert.equal(logsRes.json.auditLogs.length, 1);

    // Profile PATCH /api/auth/me blocks privileged role escalation & accepts allowed fields
    const escalateProfile = await apiRequest("/api/auth/me", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${makeToken(OTHER_USER_ID, "client")}` },
      body: { fullName: "Attempt", role: "admin" },
    });
    assert.equal(escalateProfile.status, 400);

    const validProfile = await apiRequest("/api/auth/me", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${makeToken(OTHER_USER_ID, "client")}` },
      body: { fullName: "Updated Collector Name", preferredCurrency: "INR" },
    });
    assert.equal(validProfile.status, 200);
    assert.equal(validProfile.json.user.role, "client");
    assert.ok(auditEvents.some((e) => e.action === "USER_PROFILE_UPDATED"));

    // Frontend dashboard uses enquiries.getMy rather than admin enquiries.getAll
    const dashSource = fs.readFileSync(
      path.resolve(__dirname, "../../frontend/app/dashboard/page.tsx"),
      "utf8"
    );
    assert.equal(dashSource.includes("enquiries.getMy"), true);
    assert.equal(dashSource.includes("enquiries.getAll"), false);
  });

  it("9. Cross-advisor valuation update blocked, advisor overview redacts auditLogs, and enquiries/my strictly filters userId", async () => {
    const otherAdvisorId = new mongoose.Types.ObjectId().toString();
    const conId = new mongoose.Types.ObjectId();
    const valId = new mongoose.Types.ObjectId();

    usersById[otherAdvisorId] = {
      _id: new mongoose.Types.ObjectId(otherAdvisorId),
      fullName: "Second Advisor",
      email: "advisor2@darbaar.test",
      role: "advisor",
      isKycVerified: true,
      isEmailVerified: true,
    };

    mock.method(Valuation, "findById", () =>
      makeChainQuery({
        _id: valId,
        consignmentId: conId,
        indicativeRange: { min: 1000, max: 2000, currency: "USD" },
      })
    );
    mock.method(Consignment, "findById", () =>
      makeChainQuery({
        _id: conId,
        assignedAdvisorId: new mongoose.Types.ObjectId(ADVISOR_ID),
      })
    );

    const crossAdvisorPatch = await apiRequest(`/api/valuations/${valId}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${makeToken(otherAdvisorId, "advisor")}` },
      body: { min: 5000, max: 7000 },
    });
    assert.equal(crossAdvisorPatch.status, 403);

    // Advisor calling /api/admin/overview gets stats without recentAuditLogs
    mock.method(Asset, "countDocuments", async () => 1);
    mock.method(Asset, "aggregate", async () => []);
    mock.method(Enquiry, "countDocuments", async () => 1);
    mock.method(AdvisoryRequest, "countDocuments", async () => 0);
    mock.method(User, "countDocuments", async () => 2);
    mock.method(Consignment, "countDocuments", async () => 1);
    mock.method(Valuation, "countDocuments", async () => 1);
    mock.method(SecureDocument, "countDocuments", async () => 0);

    const advisorOverview = await apiRequest("/api/admin/overview", {
      headers: { Authorization: `Bearer ${makeToken(ADVISOR_ID, "advisor")}` },
    });
    assert.equal(advisorOverview.status, 200);
    assert.deepEqual(advisorOverview.json.recentAuditLogs, []);

    // enquiries/my queries strictly by req.user._id
    let capturedEnqQuery: any = null;
    mock.method(Enquiry, "find", (q: any) => {
      capturedEnqQuery = q;
      return makeChainQuery([]);
    });
    const myEnqRes = await apiRequest("/api/enquiries/my", {
      headers: { Authorization: `Bearer ${makeToken(OTHER_USER_ID, "client")}` },
    });
    assert.equal(myEnqRes.status, 200);
    assert.equal(String(capturedEnqQuery.userId), OTHER_USER_ID);
    assert.equal(capturedEnqQuery.$or, undefined);
  });
});
