import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { uploadArtwork, deleteArtwork } from "../controllers/upload.controller";
import { authenticate, authorize } from "../middleware/auth";
import { uploadArtworkMiddleware } from "../middleware/upload";
import { createUploadRateLimiter } from "../middleware/rateLimit";

const router = Router();
const uploadLimiter = createUploadRateLimiter();

function handleMulterErrors(req: Request, res: Response, next: NextFunction) {
  uploadArtworkMiddleware.single("image")(req, res, (err: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        res.status(400).json({
          success: false,
          error: "File size exceeds 10MB limit. Please compress high-resolution plate.",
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

router.post(
  "/image",
  authenticate,
  authorize("admin", "advisor", "dealer"),
  uploadLimiter,
  handleMulterErrors,
  uploadArtwork
);

router.delete("/image/:publicId", authenticate, authorize("admin", "advisor", "dealer"), deleteArtwork);
router.delete("/image", authenticate, authorize("admin", "advisor", "dealer"), deleteArtwork);

export default router;
