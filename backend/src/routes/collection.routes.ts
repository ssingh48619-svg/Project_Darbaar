import { Router } from "express";
import { getMyCollection, addToCollection, removeFromCollection } from "../controllers/collection.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { CollectionItemSchema } from "../validators/asset.validator";

const router = Router();

router.use(authenticate);

router.get("/my", getMyCollection);
router.post("/items", validate(CollectionItemSchema), addToCollection);
router.delete("/items/:assetId", removeFromCollection);

export default router;

