import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import {
  uploadPrivateDocument,
  getMyDocuments,
  getAdminDocuments,
  getPrivateDocumentAccessUrl,
  deletePrivateDocument,
} from "../controllers/document.controller";
import { authenticate, requireRoles } from "../middleware/auth";
import { uploadPrivateDocumentMiddleware } from "../middleware/documentUpload";
import { createUploadRateLimiter } from "../middleware/rateLimit";

const router = Router();
const uploadLimiter = createUploadRateLimiter();

function handleDocumentMulterErrors(req: Request, res: Response, next: NextFunction) {
  uploadPrivateDocumentMiddleware.single("document")(req, res, (err: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        res.status(400).json({
          success: false,
          error: "Document exceeds 10MB maximum limit.",
        });
        return;
      }
      res.status(400).json({ success: false, error: err.message });
      return;
    } else if (err) {
      res.status(400).json({ success: false, error: err.message });
      return;
    }
    next();
  });
}

router.use(authenticate);

router.post(
  "/upload",
  uploadLimiter,
  handleDocumentMulterErrors,
  uploadPrivateDocument
);
router.get("/my", getMyDocuments);
router.get("/admin", requireRoles("admin", "advisor"), getAdminDocuments);
router.get("/:id/access", getPrivateDocumentAccessUrl);
router.delete("/:id", deletePrivateDocument);

export default router;
