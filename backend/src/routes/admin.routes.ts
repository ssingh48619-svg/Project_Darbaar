import { Router } from "express";
import { getOverviewStats, getUsers, getAuditLogs, updateUserPermissions } from "../controllers/admin.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { UpdatePermissionsSchema } from "../validators/auth.validator";

const router = Router();

router.use(authenticate);
router.use(authorize("admin"));

router.get("/overview", getOverviewStats);
router.get("/users", getUsers);
router.get("/audit-logs", getAuditLogs);
router.patch("/users/:id/permissions", validate(UpdatePermissionsSchema), updateUserPermissions);

export default router;

