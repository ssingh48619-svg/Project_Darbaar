import { Router } from "express";
import {
  createValuationProposal,
  updateValuationProposal,
  getMyValuations,
  listAllValuationsAdmin,
  respondToValuationProposal,
} from "../controllers/valuation.controller";
import { authenticate, requireRoles } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  CreateValuationProposalSchema,
  UpdateValuationProposalSchema,
  SellerValuationDecisionSchema,
} from "../validators/phaseD.validator";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  requireRoles("admin", "advisor"),
  validate(CreateValuationProposalSchema),
  createValuationProposal
);
router.get("/my", getMyValuations);
router.get("/", requireRoles("admin", "advisor"), listAllValuationsAdmin);
router.patch(
  "/:id",
  requireRoles("admin", "advisor"),
  validate(UpdateValuationProposalSchema),
  updateValuationProposal
);
router.post(
  "/:id/decision",
  validate(SellerValuationDecisionSchema),
  respondToValuationProposal
);

export default router;
