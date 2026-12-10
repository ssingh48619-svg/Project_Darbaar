import { Router } from "express";
import {
  getAssets,
  getAssetById,
  getRelatedAssets,
  createAsset,
  updateAsset,
  deleteAsset,
} from "../controllers/asset.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  CreateAssetSchema,
  UpdateAssetSchema,
  ListAssetsQuerySchema,
  AssetIdParamSchema,
} from "../validators/asset.validator";

const router = Router();

router.get("/", validate(ListAssetsQuerySchema), getAssets);
router.get("/:id/related", validate(AssetIdParamSchema), getRelatedAssets);
router.get("/:id", validate(AssetIdParamSchema), getAssetById);
router.post("/", authenticate, authorize("admin", "advisor", "dealer"), validate(CreateAssetSchema), createAsset);
router.patch("/:id", authenticate, authorize("admin", "advisor"), validate(UpdateAssetSchema), updateAsset);
router.delete("/:id", authenticate, authorize("admin"), validate(AssetIdParamSchema), deleteAsset);

export default router;

