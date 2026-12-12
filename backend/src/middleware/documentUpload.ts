import multer from "multer";
import path from "path";
import { Request } from "express";

const storage = multer.memoryStorage();

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_DOCUMENT_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "webp"] as const;

export const MAX_PRIVATE_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10MB

export const uploadPrivateDocumentMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_PRIVATE_DOCUMENT_BYTES,
    files: 1,
  },
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    callback: multer.FileFilterCallback
  ) => {
    const ext = path.extname(file.originalname || "").replace(".", "").toLowerCase();
    if (
      !ALLOWED_DOCUMENT_MIME_TYPES.includes(file.mimetype as any) ||
      !ALLOWED_DOCUMENT_EXTENSIONS.includes(ext as any)
    ) {
      callback(
        new Error(
          `Unsupported document type (${file.mimetype || "unknown"} / .${ext || "none"}). Permitted formats: PDF, JPEG, PNG, and WebP.`
        )
      );
      return;
    }
    callback(null, true);
  },
});

/**
 * Inspects actual leading bytes of the uploaded buffer to verify file magic signature
 * matches the declared MIME type and file extension, blocking spoofed uploads.
 */
export function validateDocumentFileSignature(
  buffer: Buffer,
  mimeType: string,
  originalFilename: string
): { valid: boolean; extension: "pdf" | "jpg" | "jpeg" | "png" | "webp"; error?: string } {
  if (!buffer || buffer.length < 4) {
    return { valid: false, extension: "pdf", error: "Uploaded file is empty or corrupted." };
  }

  if (buffer.length > MAX_PRIVATE_DOCUMENT_BYTES) {
    return { valid: false, extension: "pdf", error: "Document exceeds 10MB maximum limit." };
  }

  const ext = path.extname(originalFilename || "").replace(".", "").toLowerCase();
  if (!ALLOWED_DOCUMENT_EXTENSIONS.includes(ext as any)) {
    return { valid: false, extension: "pdf", error: "Unsupported file extension." };
  }

  if (mimeType === "application/pdf") {
    const header = buffer.subarray(0, 5).toString("ascii");
    if (ext !== "pdf" || header !== "%PDF-") {
      return { valid: false, extension: "pdf", error: "Invalid PDF signature." };
    }
    return { valid: true, extension: "pdf" };
  }

  if (mimeType === "image/jpeg") {
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if ((ext !== "jpg" && ext !== "jpeg") || !isJpeg) {
      return { valid: false, extension: "jpg", error: "Invalid JPEG signature." };
    }
    return { valid: true, extension: ext === "jpeg" ? "jpeg" : "jpg" };
  }

  if (mimeType === "image/png") {
    const isPng =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    if (ext !== "png" || !isPng) {
      return { valid: false, extension: "png", error: "Invalid PNG signature." };
    }
    return { valid: true, extension: "png" };
  }

  if (mimeType === "image/webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.length >= 12 ? buffer.subarray(8, 12).toString("ascii") : "";
    if (ext !== "webp" || riff !== "RIFF" || webp !== "WEBP") {
      return { valid: false, extension: "webp", error: "Invalid WebP signature." };
    }
    return { valid: true, extension: "webp" };
  }

  return { valid: false, extension: "pdf", error: "Unsupported document MIME type." };
}

export function sanitizeDocumentFilename(filename: string): string {
  const base = path.basename(filename || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 180) || "document";
}
