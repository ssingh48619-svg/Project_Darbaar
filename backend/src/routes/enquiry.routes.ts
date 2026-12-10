import { Router } from "express";
import {
  createEnquiry,
  getMyEnquiries,
  getAllEnquiries,
  updateEnquiryStatus,
} from "../controllers/enquiry.controller";
import { authenticate, authorize, optionalAuthenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createEnquiryRateLimiter } from "../middleware/rateLimit";
import { CreateEnquirySchema, UpdateEnquiryStatusSchema } from "../validators/enquiry.validator";

const router = Router();
const enquiryLimiter = createEnquiryRateLimiter();

router.post("/", enquiryLimiter, optionalAuthenticate, validate(CreateEnquirySchema), createEnquiry);
router.get("/my", authenticate, getMyEnquiries);
router.get("/", authenticate, authorize("admin", "advisor"), getAllEnquiries);
router.patch("/:id", authenticate, authorize("admin", "advisor"), validate(UpdateEnquiryStatusSchema), updateEnquiryStatus);

export default router;
