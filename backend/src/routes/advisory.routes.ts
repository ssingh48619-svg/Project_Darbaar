import { Router } from "express";
import {
  createAdvisoryRequest,
  getMyAdvisoryRequests,
  getAllAdvisoryRequests,
} from "../controllers/advisory.controller";
import { authenticate, authorize, optionalAuthenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createEnquiryRateLimiter } from "../middleware/rateLimit";
import { CreateAdvisorySchema } from "../validators/advisory.validator";

const router = Router();
const advisoryLimiter = createEnquiryRateLimiter();

router.post("/", advisoryLimiter, optionalAuthenticate, validate(CreateAdvisorySchema), createAdvisoryRequest);
router.get("/my", authenticate, getMyAdvisoryRequests);
router.get("/", authenticate, authorize("admin", "advisor"), getAllAdvisoryRequests);

export default router;
