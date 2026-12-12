import { Response } from "express";
import mongoose from "mongoose";
import { Collection } from "../models/Collection";
import { Asset } from "../models/Asset";
import { AuthenticatedRequest } from "../middleware/auth";
import { logAuditEvent } from "../services/audit.service";

async function calculateTrustedCollectionValuation(assetIds: mongoose.Types.ObjectId[]): Promise<number> {
  if (!assetIds || assetIds.length === 0) return 0;
  const assets = await Asset.find({
    _id: { $in: assetIds },
    isDemonstration: { $ne: true },
  }).select("valuationMinUSD valuationMaxUSD isDemonstration");
  return assets.reduce((sum, item) => {
    if (item.isDemonstration) return sum;
    const min = Number(item.valuationMinUSD) || 0;
    const max = Number(item.valuationMaxUSD) || 0;
    return sum + Math.round((min + max) / 2);
  }, 0);
}

export async function getMyCollection(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required" });
      return;
    }

    let collection = await Collection.findOne({ userId: req.user._id }).populate("assetIds");

    if (!collection) {
      collection = await Collection.create({
        userId: req.user._id,
        title: "My Private Vault Portfolio",
        isPrivate: true,
        assetIds: [],
        totalEstimatedValueUSD: 0,
      });
    } else {
      const populatedAssets = Array.isArray(collection.assetIds) ? collection.assetIds : [];
      const computedValue = populatedAssets.reduce((sum: number, item: any) => {
        if (item?.isDemonstration) return sum;
        const min = Number(item?.valuationMinUSD) || 0;
        const max = Number(item?.valuationMaxUSD) || 0;
        return sum + Math.round((min + max) / 2);
      }, 0);
      if (collection.totalEstimatedValueUSD !== computedValue) {
        collection.totalEstimatedValueUSD = computedValue;
        await collection.save();
      }
    }

    res.status(200).json({
      success: true,
      collection,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to open private vault collection.",
    });
  }
}

export async function addToCollection(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required" });
      return;
    }

    const { assetId } = req.body;
    if (!assetId || typeof assetId !== "string" || !mongoose.Types.ObjectId.isValid(assetId)) {
      res.status(400).json({
        success: false,
        error: "A valid assetId is required.",
      });
      return;
    }

    const asset = await Asset.findById(assetId).select(
      "_id valuationMinUSD valuationMaxUSD title isDemonstration"
    );
    if (!asset) {
      res.status(404).json({
        success: false,
        error: "Asset not found in DARBAAR catalogue.",
      });
      return;
    }

    if (asset.isDemonstration) {
      res.status(400).json({
        success: false,
        error: "Demonstration assets are illustrative only and cannot be saved as client inventory.",
      });
      return;
    }

    let collection = await Collection.findOne({ userId: req.user._id });
    if (!collection) {
      collection = new Collection({
        userId: req.user._id,
        title: "My Private Vault Portfolio",
        isPrivate: true,
        assetIds: [],
        totalEstimatedValueUSD: 0,
      });
    }

    const assetIdStr = asset._id.toString();
    if (!collection.assetIds.some((id) => id.toString() === assetIdStr)) {
      collection.assetIds.push(new mongoose.Types.ObjectId(assetIdStr));
    }

    // Never trust client-supplied estimatedValueUSD; calculate exclusively from trusted Asset documents.
    collection.totalEstimatedValueUSD = await calculateTrustedCollectionValuation(collection.assetIds);

    await collection.save();

    await logAuditEvent({
      userId: req.user._id,
      action: "COLLECTION_ITEM_ADDED",
      entityType: "Collection",
      entityId: collection._id.toString(),
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: {
        assetId: assetIdStr,
        totalEstimatedValueUSD: collection.totalEstimatedValueUSD,
      },
    });

    res.status(201).json({
      success: true,
      message: "Asset saved to collection.",
      collection,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to save asset to collection.",
    });
  }
}

export async function removeFromCollection(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Authentication required" });
      return;
    }

    const assetId = String(req.params.assetId || "").trim();
    if (!mongoose.Types.ObjectId.isValid(assetId)) {
      res.status(400).json({
        success: false,
        error: "A valid assetId parameter is required.",
      });
      return;
    }

    const collection = await Collection.findOne({ userId: req.user._id });
    if (!collection) {
      res.status(404).json({
        success: false,
        error: "Collection not found.",
      });
      return;
    }

    const beforeCount = collection.assetIds.length;
    collection.assetIds = collection.assetIds.filter((id) => id.toString() !== assetId);

    if (collection.assetIds.length === beforeCount) {
      res.status(404).json({
        success: false,
        error: "Asset is not in your saved collection.",
      });
      return;
    }

    collection.totalEstimatedValueUSD = await calculateTrustedCollectionValuation(collection.assetIds);
    await collection.save();

    await logAuditEvent({
      userId: req.user._id,
      action: "COLLECTION_ITEM_REMOVED",
      entityType: "Collection",
      entityId: collection._id.toString(),
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      changes: {
        assetId,
        totalEstimatedValueUSD: collection.totalEstimatedValueUSD,
      },
    });

    res.status(200).json({
      success: true,
      message: "Asset removed from collection.",
      collection,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: "Unable to remove asset from collection.",
    });
  }
}
