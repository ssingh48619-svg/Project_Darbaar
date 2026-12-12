import { Router } from "express";
import {
  getOverviewStats,
  getUsers,
  getAuditLogs,
  updateUserPermissions,
} from "../controllers/admin.controller";
import { authenticate, authorize, requireRoles } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { UpdatePermissionsSchema } from "../validators/auth.validator";
import { AuditLogsQuerySchema } from "../validators/phaseD.validator";

const router = Router();

router.use(authenticate);

// Advisors & Admins can access operational overview telemetry
router.get("/overview", requireRoles("admin", "advisor"), getOverviewStats);

// Strictly Administrator-only governance routes
router.get("/users", authorize("admin"), getUsers);
router.get("/audit-logs", authorize("admin"), validate(AuditLogsQuerySchema), getAuditLogs);
router.patch(
  "/users/:id/permissions",
  authorize("admin"),
  validate(UpdatePermissionsSchema),
  updateUserPermissions
);

export default router;
