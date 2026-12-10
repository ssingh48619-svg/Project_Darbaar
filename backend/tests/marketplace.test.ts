import { before, after, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { PassThrough } from "node:stream";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-suite-strong-jwt-secret-min-32-chars-2026-darbaar";
process.env.COOKIE_SECRET = "test-suite-strong-cookie-secret-2026";
process.env.ENABLE_DEMO_CATALOGUE = "true";

const { createApp } = require("../src/app");
const { getJwtSecret } = require("../src/config/env");
const { Asset } = require("../src/models/Asset");
const { User } = require("../src/models/User");
const { Collection } = require("../src/models/Collection");
const { AuditLog } = require("../src/models/AuditLog");

const GENUINE_ID_1 = new mongoose.Types.ObjectId("670000000000000000000001");
const GENUINE_ID_2 = new mongoose.Types.ObjectId("670000000000000000000002");
const DEMO_DB_ID = new mongoose.Types.ObjectId("670000000000000000000003");
const CLIENT_USER_ID = new mongoose.Types.ObjectId("670000000000000000000099");

const GENUINE_ASSETS = [
  {
    _id: GENUINE_ID_1,
    title: "Patek Philippe Ref. 2499 First Series",
    slug: "patek-philippe-ref-2499-first-series",
    makerOrArtist: "Patek Philippe",
    year: "1953",
    category: "timepieces",
    categoryLabel: "Rare Timepieces",
    referenceNumber: "DRB-TP-2499",
    dimensionsOrSpecs: "37.5mm 18k yellow gold chronograph",
    conditionSummary: "Unpolished original lugs, crisp hallmarks",
    provenanceSummary: "Single private collection ownership notes",
    provenanceStatus: "Documented",
    verificationStatus: "Verified Provenance",
    valuationMinUSD: 900000,
    valuationMaxUSD: 1200000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: false,
    image: "/images/editorial/watch-chronograph-2.jpg",
    galleryImages: ["/images/editorial/watch-chronograph-2.jpg"],
    summary: "Rare manual-wind perpetual calendar chronograph.",
    historicalContext: "Produced in small series in Geneva.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Specialist Assessed",
        preservationScore: 92,
        caseOrSupport: "Sharp case bevels",
        dialOrSurface: "Original enamel signature",
        movementOrStructure: "Calibre 13''' inspected",
        originalityRating: "External specialist report attached",
        inspectionLocation: "Independent Specialist Workshop",
      },
      provenanceTimeline: [
        {
          year: "1953",
          location: "Private Collection",
          description: "Initial archive register entry recorded.",
          documentationType: "Manufacturer Archive Extract",
          isVerified: true,
        },
      ],
      independentInspector: "External Watch Specialist AG",
      inspectionDate: "Oct 2026",
      dossierReference: "REF-2499-01",
      availableReports: ["Extract from the Archives"],
    },
    createdBy: new mongoose.Types.ObjectId("670000000000000000000088"),
    createdAt: new Date("2026-12-02T00:00:00Z"),
  },
  {
    _id: GENUINE_ID_2,
    title: "Udaipur Court Darbaar Painting",
    slug: "udaipur-court-darbaar-painting",
    makerOrArtist: "Mewar School",
    year: "Circa 1740",
    category: "fine-art",
    categoryLabel: "Fine Art & Miniatures",
    referenceNumber: "DRB-FA-1740",
    dimensionsOrSpecs: "Gouache and gold on wasli paper",
    conditionSummary: "Original mineral pigments intact",
    provenanceSummary: "Seller-submitted royal estate inventory note",
    provenanceStatus: "Pending Verification",
    verificationStatus: "Seller Documentation",
    valuationMinUSD: 120000,
    valuationMaxUSD: 160000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: false,
    image: "/images/museum/mewar-court.jpg",
    galleryImages: ["/images/museum/mewar-court.jpg"],
    summary: "Eighteenth-century Mewar miniature composition.",
    historicalContext: "Painted with mineral pigments on layered wasli.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Pending independent inspection",
        preservationScore: 0,
        caseOrSupport: "Verification status: Not yet established.",
        dialOrSurface: "Verification status: Not yet established.",
        movementOrStructure: "Verification status: Not yet established.",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: "REF-FA-1740",
      availableReports: [],
    },
    createdBy: new mongoose.Types.ObjectId("670000000000000000000077"),
    createdAt: new Date("2026-12-03T00:00:00Z"),
  },
];

function stripProjection(doc: any, projectionStr?: string) {
  const clone = JSON.parse(JSON.stringify(doc));
  if (projectionStr && projectionStr.includes("-createdBy")) {
    delete clone.createdBy;
    delete clone.__v;
  }
  return clone;
}

function makeAssetQuery(records: any[]) {
  let activeProjection: string | undefined;
  let activeSort: Record<string, 1 | -1> = {};
  let activeSkip = 0;
  let activeLimit = 50;

  const query: any = {
    select(p: string) {
      activeProjection = p;
      return query;
    },
    sort(s: Record<string, 1 | -1>) {
      activeSort = s;
      return query;
    },
    skip(n: number) {
      activeSkip = n;
      return query;
    },
    limit(n: number) {
      activeLimit = n;
      return query;
    },
    then(resolve: any, reject?: any) {
      let out = [...records];
      if (activeSort.valuationMinUSD === 1) {
        out.sort((a, b) => a.valuationMinUSD - b.valuationMinUSD);
      } else if (activeSort.valuationMaxUSD === -1) {
        out.sort((a, b) => b.valuationMaxUSD - a.valuationMaxUSD);
      } else if (activeSort.title === 1) {
        out.sort((a, b) => a.title.localeCompare(b.title));
      } else {
        out.sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
      }
      out = out.slice(activeSkip, activeSkip + activeLimit).map((item) => stripProjection(item, activeProjection));
      return Promise.resolve(out).then(resolve, reject);
    },
  };
  return query;
}

function makeSingleQuery(doc: any) {
  let activeProjection: string | undefined;
  const query: any = {
    select(p: string) {
      activeProjection = p;
      return query;
    },
    populate() {
      return query;
    },
    then(resolve: any, reject?: any) {
      return Promise.resolve(doc ? stripProjection(doc, activeProjection) : null).then(resolve, reject);
    },
  };
  return query;
}

describe("DARBAAR Phase C Marketplace, Demonstration Catalogue & Asset Detail Suite", () => {
  let app: any;

  async function apiRequest(
    urlPath: string,
    options: { method?: string; body?: any; headers?: Record<string, string> } = {}
  ) {
    return new Promise<{ status: number; json: any; text: string }>((resolve, reject) => {
      const rawBody = options.body !== undefined ? JSON.stringify(options.body) : undefined;
      const headers: Record<string, string> = {
        "x-forwarded-for": "198.51.100.200",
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
      req.socket = { remoteAddress: "198.51.100.200", encrypted: false };
      req.connection = req.socket;

      const res: any = new http.ServerResponse(req);
      const chunks: Buffer[] = [];
      res.write = (chunk: any, enc?: any, cb?: any) => {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        if (typeof enc === "function") enc();
        else if (typeof cb === "function") cb();
        return true;
      };
      res.end = (chunk?: any, enc?: any, cb?: any) => {
        if (chunk && typeof chunk !== "function") {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        }
        if (typeof chunk === "function") chunk();
        else if (typeof enc === "function") enc();
        else if (typeof cb === "function") cb();
        const text = Buffer.concat(chunks).toString("utf8");
        let json: any = null;
        try {
          json = JSON.parse(text);
        } catch {
          json = { raw: text };
        }
        resolve({ status: res.statusCode, json, text });
        return res;
      };

      app(req, res, (err: any) => {
        if (err) reject(err);
      });
      if (rawBody !== undefined) req.push(Buffer.from(rawBody));
      req.push(null);
    });
  }

  before(() => {
    app = createApp();
  });

  after(() => {
    mock.restoreAll();
  });

  beforeEach(() => {
    mock.restoreAll();
    mock.method(AuditLog, "create", async (doc: any) => ({ _id: new mongoose.Types.ObjectId(), ...doc }));
  });

  it("1. Marketplace returns genuine DB assets cleanly without exposing createdBy", async () => {
    mock.method(Asset, "countDocuments", async (filter: any = {}) => {
      if (filter.isDemonstration === true) return 0;
      return GENUINE_ASSETS.length;
    });
    mock.method(Asset, "find", () => makeAssetQuery(GENUINE_ASSETS));

    const res = await apiRequest("/api/assets");
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.equal(res.json.assets.length, 2);
    assert.equal(res.json.catalogueMeta.genuineCount, 2);
    assert.equal(res.json.catalogueMeta.demoModeActive, false);
    assert.equal(res.text.includes("createdBy"), false);
  });

  it("2. Demonstration catalogue activates when database has zero assets and clearly marks entries", async () => {
    mock.method(Asset, "countDocuments", async () => 0);

    const res = await apiRequest("/api/assets");
    assert.equal(res.status, 200);
    assert.equal(res.json.catalogueMeta.demoModeActive, true);
    assert.equal(res.json.catalogueMeta.genuineCount, 0);
    assert.ok(res.json.assets.length > 0);
    for (const item of res.json.assets) {
      assert.equal(item.isDemonstration, true);
      assert.match(item.summary, /Not available for purchase/i);
      assert.notEqual(item.verificationStatus, "Verified Provenance");
      assert.notEqual(item.verificationStatus, "Independent Authentication");
    }

    // Explicit genuine-only filter returns empty when no genuine listings exist
    const genuineOnly = await apiRequest("/api/assets?listingType=genuine");
    assert.equal(genuineOnly.status, 200);
    assert.equal(genuineOnly.json.assets.length, 0);
    assert.equal(genuineOnly.json.total, 0);
  });

  it("3. Search matches title, maker, category, and provenance keywords safely", async () => {
    mock.method(Asset, "countDocuments", async () => 0);

    const byTitle = await apiRequest("/api/assets?search=Perpetual");
    assert.equal(byTitle.status, 200);
    assert.equal(byTitle.json.assets.length, 1);

    const byMaker = await apiRequest("/api/assets?search=Udaipur");
    assert.equal(byMaker.status, 200);
    assert.equal(byMaker.json.assets.length, 1);

    const byCategory = await apiRequest("/api/assets?search=Timepieces");
    assert.equal(byCategory.status, 200);
    assert.equal(byCategory.json.assets.length, 2);
  });

  it("4. Category, department, price filters, sorting, and pagination work accurately", async () => {
    mock.method(Asset, "countDocuments", async () => 0);

    const catRes = await apiRequest("/api/assets?category=fine-art");
    assert.equal(catRes.status, 200);
    assert.equal(catRes.json.total, 2);

    const deptRes = await apiRequest("/api/assets?department=Collectibles");
    assert.equal(deptRes.status, 200);
    assert.equal(deptRes.json.total, 2);

    const priceRes = await apiRequest("/api/assets?minPrice=150000&maxPrice=250000");
    assert.equal(priceRes.status, 200);
    assert.equal(priceRes.json.total, 1);

    const sortedAlpha = await apiRequest("/api/assets?sort=alpha&limit=2&page=2");
    assert.equal(sortedAlpha.status, 200);
    assert.equal(sortedAlpha.json.page, 2);
    assert.equal(sortedAlpha.json.limit, 2);
    assert.equal(sortedAlpha.json.total, 6);
    assert.equal(sortedAlpha.json.totalPages, 3);
    assert.equal(sortedAlpha.json.assets.length, 2);
  });

  it("5. Invalid query parameters and malformed asset IDs return 400; missing assets return 404", async () => {
    const badLimit = await apiRequest("/api/assets?limit=100");
    assert.equal(badLimit.status, 400);

    const badPriceRange = await apiRequest("/api/assets?minPrice=5000&maxPrice=1000");
    assert.equal(badPriceRange.status, 400);

    const badParam = await apiRequest("/api/assets?injectedField=1");
    assert.equal(badParam.status, 400);

    const badId = await apiRequest("/api/assets/invalid$$id");
    assert.equal(badId.status, 400);

    mock.method(Asset, "findById", () => makeSingleQuery(null));
    mock.method(Asset, "findOne", () => makeSingleQuery(null));
    mock.method(Asset, "countDocuments", async () => 1);
    const missing = await apiRequest(`/api/assets/${new mongoose.Types.ObjectId().toString()}`);
    assert.equal(missing.status, 404);
  });

  it("6. Direct URL asset detail works by slug and ObjectId without exposing private creator fields", async () => {
    mock.method(Asset, "findById", () => makeSingleQuery(GENUINE_ASSETS[0]));
    mock.method(Asset, "findOne", () => makeSingleQuery(GENUINE_ASSETS[1]));

    const byId = await apiRequest(`/api/assets/${GENUINE_ID_1.toString()}`);
    assert.equal(byId.status, 200);
    assert.equal(byId.json.asset.title, "Patek Philippe Ref. 2499 First Series");
    assert.equal(byId.text.includes("createdBy"), false);

    const bySlug = await apiRequest("/api/assets/udaipur-court-darbaar-painting");
    assert.equal(bySlug.status, 200);
    assert.equal(bySlug.json.asset.verificationStatus, "Seller Documentation");
    assert.equal(bySlug.text.includes("createdBy"), false);
  });

  it("7. Related assets endpoint excludes current asset and keeps demonstration flags explicit", async () => {
    mock.method(Asset, "countDocuments", async () => 0);

    const res = await apiRequest("/api/assets/demo-court-procession-study-mewar/related");
    assert.equal(res.status, 200);
    assert.ok(res.json.relatedAssets.length > 0);
    for (const rel of res.json.relatedAssets) {
      assert.notEqual(rel.slug, "demo-court-procession-study-mewar");
      assert.equal(rel.isDemonstration, true);
    }
  });

  it("8. Collection save/remove requires authentication, rejects demo assets, and removes cleanly", async () => {
    const unauth = await apiRequest("/api/collections/items", {
      method: "POST",
      body: { assetId: GENUINE_ID_1.toString() },
    });
    assert.equal(unauth.status, 401);

    mock.method(User, "findById", () =>
      makeSingleQuery({
        _id: CLIENT_USER_ID,
        email: "collector@example.com",
        role: "client",
        isEmailVerified: true,
      })
    );
    const clientToken = jwt.sign({ id: CLIENT_USER_ID.toString(), role: "client" }, getJwtSecret(), {
      expiresIn: "1h",
    });

    // Reject demonstration asset save
    mock.method(Asset, "findById", () =>
      makeSingleQuery({
        _id: DEMO_DB_ID,
        title: "Demo Item",
        valuationMinUSD: 1000,
        valuationMaxUSD: 2000,
        isDemonstration: true,
      })
    );
    const demoReject = await apiRequest("/api/collections/items", {
      method: "POST",
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { assetId: DEMO_DB_ID.toString() },
    });
    assert.equal(demoReject.status, 400);

    // Save genuine asset & delete from collection cleanly
    const savedCollection: any = {
      _id: new mongoose.Types.ObjectId(),
      userId: CLIENT_USER_ID,
      assetIds: [],
      totalEstimatedValueUSD: 0,
      save: async () => savedCollection,
    };
    mock.method(Collection, "findOne", async () => savedCollection);
    mock.method(Asset, "findById", () => makeSingleQuery(GENUINE_ASSETS[0]));
    mock.method(Asset, "find", () => makeAssetQuery([GENUINE_ASSETS[0]]));

    const added = await apiRequest("/api/collections/items", {
      method: "POST",
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { assetId: GENUINE_ID_1.toString() },
    });
    assert.equal(added.status, 201);
    assert.equal(added.json.collection.totalEstimatedValueUSD, 1050000);

    mock.method(Asset, "find", () => makeAssetQuery([]));
    const removed = await apiRequest(`/api/collections/items/${GENUINE_ID_1.toString()}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.equal(removed.status, 200);
    assert.equal(removed.json.collection.assetIds.length, 0);
    assert.equal(removed.json.collection.totalEstimatedValueUSD, 0);
  });

  it("9. Asset detail and disclosure guards enforce conditional verification and disallow purchase/checkout flows", () => {
    const fs = require("node:fs");
    const path = require("node:path");
    const detailPage = fs.readFileSync(
      path.resolve(__dirname, "../../frontend/app/asset/[id]/page.tsx"),
      "utf8"
    );
    const marketplacePage = fs.readFileSync(
      path.resolve(__dirname, "../../frontend/app/marketplace/page.tsx"),
      "utf8"
    );
    const disclosures = fs.readFileSync(
      path.resolve(__dirname, "../../frontend/lib/disclosures.ts"),
      "utf8"
    );

    assert.equal(/Buy Now|Add to Cart|Proceed to Checkout/i.test(detailPage), false);
    assert.equal(detailPage.includes("resolveVerificationDisplay(asset)"), true);
    assert.equal(detailPage.includes("ESCROW_SETTLEMENT_DISCLOSURE"), true);
    assert.equal(disclosures.includes("!asset.isDemonstration"), true);
    assert.equal(disclosures.includes("Verification status: Not yet established."), true);
    assert.equal(marketplacePage.includes("window.history.replaceState"), true);
  });

  it("10. Public asset endpoints work without auth and collections enforce strict user-scoped JWT isolation", async () => {
    mock.method(Asset, "countDocuments", async () => 0);
    mock.method(Asset, "findOne", () => makeSingleQuery(null));
    mock.method(Asset, "findById", () => makeSingleQuery(null));

    // Public asset lookup succeeds without Authorization header (incognito visitor)
    const publicDetail = await apiRequest("/api/assets/demo-court-procession-study-mewar");
    assert.equal(publicDetail.status, 200);
    assert.equal(publicDetail.json.asset.slug, "demo-court-procession-study-mewar");

    // Unauthenticated collection read returns 401
    const anonCollection = await apiRequest("/api/collections/my");
    assert.equal(anonCollection.status, 401);

    // Attempting to access /api/collections/<otherUserId> unauthenticated returns 401
    const otherUserRoute = await apiRequest(`/api/collections/${CLIENT_USER_ID.toString()}`);
    assert.ok(otherUserRoute.status === 401 || otherUserRoute.status === 403 || otherUserRoute.status === 404);

    // Attempting to scope POST /api/collections/items to another userId only queries authenticated JWT userId
    const attackerUserId = new mongoose.Types.ObjectId("670000000000000000000055");
    const victimUserId = new mongoose.Types.ObjectId("670000000000000000000066");
    let queriedUserId: string | null = null;

    mock.method(User, "findById", () =>
      makeSingleQuery({
        _id: attackerUserId,
        email: "attacker@example.com",
        role: "client",
        isEmailVerified: true,
      })
    );
    mock.method(Asset, "findById", () => makeSingleQuery(GENUINE_ASSETS[0]));
    mock.method(Asset, "find", () => makeAssetQuery([GENUINE_ASSETS[0]]));
    mock.method(Collection, "findOne", async (filter: any) => {
      queriedUserId = String(filter?.userId || "");
      return {
        _id: new mongoose.Types.ObjectId(),
        userId: attackerUserId,
        assetIds: [],
        totalEstimatedValueUSD: 0,
        save: async function () {
          return this;
        },
      };
    });

    const attackerToken = jwt.sign({ id: attackerUserId.toString(), role: "client" }, getJwtSecret(), {
      expiresIn: "1h",
    });
    const scoped = await apiRequest("/api/collections/items", {
      method: "POST",
      headers: { Authorization: `Bearer ${attackerToken}` },
      body: { assetId: GENUINE_ID_1.toString(), userId: victimUserId.toString() },
    });

    assert.equal(scoped.status, 201);
    assert.equal(queriedUserId, attackerUserId.toString());
    assert.notEqual(queriedUserId, victimUserId.toString());
  });
});
