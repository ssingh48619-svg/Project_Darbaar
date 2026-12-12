import { Router } from "express";
import {
  createConsignment,
  getMyConsignments,
  getConsignmentById,
  updateConsignmentDraft,
  submitDraftConsignment,
  transitionConsignmentStatus,
  requestAdditionalDocumentation,
  listAllConsignmentsAdmin,
} from "../controllers/consignment.controller";
import { authenticate, requireRoles } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createEnquiryRateLimiter } from "../middleware/rateLimit";
import {
  CreateConsignmentSchema,
  UpdateConsignmentSchema,
  ConsignmentStatusTransitionSchema,
  DocumentationRequestSchema,
  ListConsignmentsQuerySchema,
} from "../validators/phaseD.validator";

const router = Router();
const consignmentCreateLimiter = createEnquiryRateLimiter(20);

router.use(authenticate);

router.post("/", consignmentCreateLimiter, validate(CreateConsignmentSchema), createConsignment);
router.get("/my", validate(ListConsignmentsQuerySchema), getMyConsignments);
router.get(
  "/",
  requireRoles("admin", "advisor"),
  validate(ListConsignmentsQuerySchema),
  listAllConsignmentsAdmin
);
router.get("/:id", getConsignmentById);
router.patch("/:id", validate(UpdateConsignmentSchema), updateConsignmentDraft);
router.post("/:id/submit", submitDraftConsignment);
router.post("/:id/status", validate(ConsignmentStatusTransitionSchema), transitionConsignmentStatus);
router.post(
  "/:id/request-documentation",
  requireRoles("admin", "advisor"),
  validate(DocumentationRequestSchema),
  requestAdditionalDocumentation
);

export default router;
