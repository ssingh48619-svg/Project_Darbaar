import { Request, Response } from "express";
import mongoose from "mongoose";
import { Asset } from "../models/Asset";
import { AuthenticatedRequest } from "../middleware/auth";
import { logAuditEvent } from "../services/audit.service";
import { DEMONSTRATION_ASSETS, DemoAssetRecord } from "../data/demonstrationCatalog";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Never expose internal owner/creator user references or Mongoose metadata on public endpoints
const PUBLIC_ASSET_PROJECTION = "-createdBy -__v";

const ASSET_UPDATABLE_FIELDS = [
  "title",
  "slug",
  "makerOrArtist",
  "year",
  "category",
  "categoryLabel",
  "referenceNumber",
  "dimensionsOrSpecs",
  "conditionSummary",
  "provenanceSummary",
  "provenanceStatus",
  "verificationStatus",
  "valuationMinUSD",
  "valuationMaxUSD",
  "isFeatured",
  "isPrivateSale",
  "isDemonstration",
  "image",
  "galleryImages",
  "summary",
  "historicalContext",
  "specimenDetails",
] as const;

function resolveCategoryAlias(raw?: string): string | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase();
  if (!normalized || normalized === "all") return undefined;
  if (normalized === "fine art" || normalized === "fine-art") return "fine-art";
  if (normalized === "timepieces" || normalized === "watches" || normalized === "horology") {
    return "timepieces";
  }
  if (normalized === "collectibles" || normalized === "heritage collectibles") {
    return "collectibles";
  }
  if (normalized === "private sales" || normalized === "private-sales") {
    return "private-sales";
  }
  return normalized;
}

function isDemoFallbackEnabled(): boolean {
  return process.env.ENABLE_DEMO_CATALOGUE !== "false";
}

function filterAndSortDemoRecords(
  records: DemoAssetRecord[],
  query: Record<string, any>
): { items: DemoAssetRecord[]; total: number } {
  const category = resolveCategoryAlias(query.category || query.department);
  const search = typeof query.search === "string" ? query.search.trim().toLowerCase() : "";
  const condition = typeof query.condition === "string" ? query.condition.trim().toLowerCase() : "";
  const minPrice = query.minPrice !== undefined ? Number(query.minPrice) : undefined;
  const maxPrice = query.maxPrice !== undefined ? Number(query.maxPrice) : undefined;
  const verificationStatus = query.verificationStatus;
  const provenanceStatus = query.provenanceStatus;
  const listingType = query.listingType;
  const isDemonstration = query.isDemonstration;
  const isFeatured = query.isFeatured;
  const isPrivateSale = query.isPrivateSale;
  const exclude = typeof query.exclude === "string" ? query.exclude.trim() : "";

  // If caller explicitly asks for genuine-only listings when DB has 0 real entries, return empty cleanly
  if (listingType === "genuine" || isDemonstration === "false") {
    return { items: [], total: 0 };
  }

  let filtered = records.filter((item) => {
    if (exclude && (item._id === exclude || item.slug === exclude)) return false;
    if (category && item.category !== category) return false;
    if (isFeatured === "true" && !item.isFeatured) return false;
    if (isFeatured === "false" && item.isFeatured) return false;
    if (isPrivateSale === "true" && !item.isPrivateSale) return false;
    if (isPrivateSale === "false" && item.isPrivateSale) return false;
    if (verificationStatus && verificationStatus !== "all" && item.verificationStatus !== verificationStatus) {
      return false;
    }
    if (provenanceStatus && provenanceStatus !== "all" && item.provenanceStatus !== provenanceStatus) {
      return false;
    }
    if (minPrice !== undefined && item.valuationMaxUSD < minPrice) return false;
    if (maxPrice !== undefined && item.valuationMinUSD > maxPrice) return false;
    if (condition && condition !== "all") {
      const hay = `${item.conditionSummary} ${item.specimenDetails.conditionScorecard.overallGrade}`.toLowerCase();
      if (!hay.includes(condition)) return false;
    }
    if (search) {
      const hay = [
        item.title,
        item.makerOrArtist,
        item.categoryLabel,
        item.category,
        item.referenceNumber,
        item.provenanceSummary,
        item.summary,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const sort = query.sort || "newest";
  filtered = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.valuationMinUSD - b.valuationMinUSD;
    if (sort === "price-desc") return b.valuationMaxUSD - a.valuationMaxUSD;
    if (sort === "alpha") return a.title.localeCompare(b.title);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return { items: filtered, total: filtered.length };
}

export async function getAssets(req: Request, res: Response): Promise<void> {
  try {
    const {
      department,
      category,
      search,
      minPrice,
      maxPrice,
      condition,
      verificationStatus,
      provenanceStatus,
      isDemonstration,
      listingType,
      isFeatured,
      isPrivateSale,
      sort,
      exclude,
    } = req.query as Record<string, any>;

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 9, 1), 24);
    const skip = (page - 1) * limit;

    const totalAssetsInDb = await Asset.countDocuments({});

    if (totalAssetsInDb === 0 && isDemoFallbackEnabled()) {
      const { items, total } = filterAndSortDemoRecords(DEMONSTRATION_ASSETS, req.query as any);
      const paged = items.slice(skip, skip + limit);
      const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

      res.status(200).json({
        success: true,
        count: paged.length,
        total,
        page,
        limit,
        totalPages,
        catalogueMeta: {
          genuineCount: 0,
          demonstrationCount: DEMONSTRATION_ASSETS.length,
          demoModeActive: true,
        },
        assets: paged,
      });
      return;
    }

    const filter: Record<string, unknown> = {};
    const resolvedCategory = resolveCategoryAlias(category || department);
    if (resolvedCategory) {
      filter.category = resolvedCategory;
    }

    if (listingType === "genuine" || isDemonstration === "false") {
      filter.isDemonstration = false;
    } else if (listingType === "demonstration" || isDemonstration === "true") {
      filter.isDemonstration = true;
    }

    if (isFeatured === "true" || isFeatured === "false") {
      filter.isFeatured = isFeatured === "true";
    }
    if (isPrivateSale === "true" || isPrivateSale === "false") {
      filter.isPrivateSale = isPrivateSale === "true";
    }

    if (typeof verificationStatus === "string" && verificationStatus !== "all") {
      filter.verificationStatus = verificationStatus;
    }
    if (typeof provenanceStatus === "string" && provenanceStatus !== "all") {
      filter.provenanceStatus = provenanceStatus;
    }

    if (minPrice !== undefined) {
      filter.valuationMaxUSD = { $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined) {
      filter.valuationMinUSD = { $lte: Number(maxPrice) };
    }

    if (typeof condition === "string" && condition.trim().length > 0 && condition !== "all") {
      const safeCondition = escapeRegex(condition.trim());
      filter.conditionSummary = { $regex: safeCondition, $options: "i" };
    }

    if (typeof exclude === "string" && exclude.trim().length > 0) {
      if (mongoose.Types.ObjectId.isValid(exclude.trim())) {
        filter._id = { $ne: new mongoose.Types.ObjectId(exclude.trim()) };
      } else {
        filter.slug = { $ne: exclude.trim() };
      }
    }

    if (typeof search === "string" && search.trim().length > 0) {
      const safeSearch = escapeRegex(search.trim().slice(0, 120));
      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { makerOrArtist: { $regex: safeSearch, $options: "i" } },
        { categoryLabel: { $regex: safeSearch, $options: "i" } },
        { category: { $regex: safeSearch, $options: "i" } },
        { summary: { $regex: safeSearch, $options: "i" } },
        { provenanceSummary: { $regex: safeSearch, $options: "i" } },
        { referenceNumber: { $regex: safeSearch, $options: "i" } },
      ];
    }

    let sortSpec: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price-asc") sortSpec = { valuationMinUSD: 1, createdAt: -1 };
    else if (sort === "price-desc") sortSpec = { valuationMaxUSD: -1, createdAt: -1 };
    else if (sort === "alpha") sortSpec = { title: 1 };

    const [assets, total, genuineCount, demonstrationCount] = await Promise.all([
      Asset.find(filter).select(PUBLIC_ASSET_PROJECTION).sort(sortSpec).skip(skip).limit(limit),
      Asset.countDocuments(filter),
      Asset.countDocuments({ isDemonstration: false }),
      Asset.countDocuments({ isDemonstration: true }),
    ]);

    const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

    res.status(200).json({
      success: true,
      count: assets.length,
      total,
      page,
      limit,
      totalPages,
      catalogueMeta: {
        genuineCount,
        demonstrationCount,
        demoModeActive: genuineCount === 0 && demonstrationCount > 0,
      },
      assets,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to retrieve curated records from archival repository.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function getAssetById(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) {
      res.status(400).json({ success: false, error: "Asset identifier is required." });
      return;
    }

    const asset = mongoose.Types.ObjectId.isValid(id)
      ? await Asset.findById(id).select(PUBLIC_ASSET_PROJECTION)
      : await Asset.findOne({ slug: id.toLowerCase() }).select(PUBLIC_ASSET_PROJECTION);

    if (asset) {
      res.status(200).json({
        success: true,
        asset,
      });
      return;
    }

    if (isDemoFallbackEnabled() && (await Asset.countDocuments({})) === 0) {
      const demoMatch = DEMONSTRATION_ASSETS.find(
        (d) => d._id === id || d.slug === id.toLowerCase()
      );
      if (demoMatch) {
        res.status(200).json({
          success: true,
          asset: demoMatch,
        });
        return;
      }
    }

    res.status(404).json({
      success: false,
      error: "Asset not found in DARBAAR catalogue.",
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Error accessing asset record.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function getRelatedAssets(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) {
      res.status(400).json({ success: false, error: "Asset identifier is required." });
      return;
    }

    const totalAssetsInDb = await Asset.countDocuments({});

    if (totalAssetsInDb === 0 && isDemoFallbackEnabled()) {
      const target = DEMONSTRATION_ASSETS.find(
        (d) => d._id === id || d.slug === id.toLowerCase()
      );
      if (!target) {
        res.status(404).json({ success: false, error: "Asset not found." });
        return;
      }

      const related = DEMONSTRATION_ASSETS.filter(
        (d) =>
          d._id !== target._id &&
          d.slug !== target.slug &&
          (d.category === target.category || d.makerOrArtist === target.makerOrArtist)
      ).slice(0, 3);

      res.status(200).json({
        success: true,
        count: related.length,
        relatedAssets: related,
      });
      return;
    }

    const sourceAsset = mongoose.Types.ObjectId.isValid(id)
      ? await Asset.findById(id).select("_id slug category makerOrArtist isDemonstration")
      : await Asset.findOne({ slug: id.toLowerCase() }).select(
          "_id slug category makerOrArtist isDemonstration"
        );

    if (!sourceAsset) {
      res.status(404).json({ success: false, error: "Asset not found." });
      return;
    }

    const related = await Asset.find({
      _id: { $ne: sourceAsset._id },
      $or: [{ category: sourceAsset.category }, { makerOrArtist: sourceAsset.makerOrArtist }],
    })
      .select(PUBLIC_ASSET_PROJECTION)
      .sort({ isDemonstration: 1, createdAt: -1 })
      .limit(3);

    res.status(200).json({
      success: true,
      count: related.length,
      relatedAssets: related,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to retrieve related assets.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function createAsset(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      createdBy: req.user?._id,
    };
    for (const field of ASSET_UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        payload[field] = req.body[field];
      }
    }

    const newAsset = await Asset.create(payload);

    await logAuditEvent({
      userId: req.user?._id,
      action: "ASSET_CREATED",
      entityType: "Asset",
      entityId: newAsset._id.toString(),
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: {
        title: newAsset.title,
        category: newAsset.category,
        referenceNumber: newAsset.referenceNumber,
      },
    });

    res.status(201).json({
      success: true,
      message: "Catalogue record saved.",
      asset: newAsset,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Catalogue creation failed.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function updateAsset(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, error: "Invalid asset identifier." });
      return;
    }

    const updatePayload: Record<string, unknown> = {};
    for (const field of ASSET_UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        updatePayload[field] = req.body[field];
      }
    }

    if (Object.keys(updatePayload).length === 0) {
      res.status(400).json({ success: false, error: "No valid updatable fields provided." });
      return;
    }

    const existing = await Asset.findById(id);
    if (!existing) {
      res.status(404).json({ success: false, error: "Asset not found" });
      return;
    }

    const effectiveMin =
      typeof updatePayload.valuationMinUSD === "number"
        ? updatePayload.valuationMinUSD
        : existing.valuationMinUSD;
    const effectiveMax =
      typeof updatePayload.valuationMaxUSD === "number"
        ? updatePayload.valuationMaxUSD
        : existing.valuationMaxUSD;

    if (effectiveMax < effectiveMin) {
      res.status(400).json({
        success: false,
        error: "Maximum valuation must be greater than or equal to minimum valuation.",
      });
      return;
    }

    const updated = await Asset.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    await logAuditEvent({
      userId: req.user?._id,
      action: "ASSET_UPDATED",
      entityType: "Asset",
      entityId: id,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: { updatedFields: Object.keys(updatePayload) },
    });

    res.status(200).json({
      success: true,
      message: "Catalogue record updated.",
      asset: updated,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Update failed.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

export async function deleteAsset(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, error: "Invalid asset identifier." });
      return;
    }

    const deleted = await Asset.findByIdAndDelete(id);

    if (!deleted) {
      res.status(404).json({ success: false, error: "Asset not found" });
      return;
    }

    await logAuditEvent({
      userId: req.user?._id,
      action: "ASSET_DELETED",
      entityType: "Asset",
      entityId: id,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: { title: deleted.title, referenceNumber: deleted.referenceNumber },
    });

    res.status(200).json({
      success: true,
      message: "Asset record removed from active catalogue.",
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Deletion failed.",
    });
  }
}
