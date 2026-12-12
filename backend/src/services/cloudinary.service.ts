import { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";
import { Readable } from "stream";
import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary";

export interface ArtworkUploadResult {
  publicId: string;
  url: string;
  secureUrl: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  createdAt: string;
}

/**
 * Uploads an artwork buffer securely to Cloudinary Media Vault
 */
export async function uploadArtworkBuffer(
  buffer: Buffer,
  folder: string = "darbaar/artworks"
): Promise<ArtworkUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials are not configured in backend/.env. Please specify CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        quality: "auto:best",
        fetch_format: "auto",
        use_filename: false,
        unique_filename: true,
      },
      (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
        if (error || !result) {
          return reject(error || new Error("Cloudinary upload failed without specific response"));
        }

        resolve({
          publicId: result.public_id,
          url: result.url,
          secureUrl: result.secure_url,
          format: result.format,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          createdAt: result.created_at,
        });
      }
    );

    // Stream buffer into Cloudinary upload stream using Node.js stream
    const readable = new Readable();
    readable._read = () => {};
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
}

/**
 * Deletes an artwork or asset photograph from Cloudinary Media Vault by publicId
 */
export async function deleteArtworkImage(publicId: string): Promise<{ success: boolean; result: string }> {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary credentials are not configured in backend/.env.");
  }

  const res = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });

  return {
    success: res.result === "ok",
    result: res.result,
  };
}

export interface PrivateDocumentUploadResult {
  publicId: string;
  format: string;
  resourceType: "raw" | "image";
  bytes: number;
}

/**
 * Uploads a confidential consignment document using Cloudinary's authenticated delivery type
 * so raw CDN URLs cannot be accessed publicly without a short-lived server-signed token.
 */
export async function uploadPrivateDocumentBuffer(
  buffer: Buffer,
  options: {
    documentKey: string;
    mimeType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
    extension: string;
  }
): Promise<PrivateDocumentUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Private document storage (Cloudinary authenticated vault) is not configured on this server."
    );
  }

  const resourceType: "raw" | "image" = options.mimeType === "application/pdf" ? "raw" : "image";
  const publicId =
    resourceType === "raw"
      ? `darbaar/private-documents/${options.documentKey}.${options.extension}`
      : `darbaar/private-documents/${options.documentKey}`;

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        resource_type: resourceType,
        type: "authenticated",
        access_mode: "authenticated",
        overwrite: false,
        use_filename: false,
        unique_filename: false,
      },
      (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
        if (error || !result) {
          return reject(error || new Error("Private document upload failed."));
        }
        resolve({
          publicId: result.public_id,
          format: result.format || options.extension,
          resourceType,
          bytes: result.bytes,
        });
      }
    );

    const readable = new Readable();
    readable._read = () => {};
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
}

/**
 * Generates a short-lived signed access URL (default 120s) for an authenticated document.
 * Never returns an unsigned public CDN URL.
 */
export function generateSignedPrivateDocumentUrl(params: {
  publicId: string;
  format: string;
  resourceType: "raw" | "image";
  ttlSeconds?: number;
}): string {
  if (!isCloudinaryConfigured()) {
    throw new Error("Private document storage is not configured.");
  }

  const ttl = Math.min(Math.max(params.ttlSeconds ?? 120, 30), 300);
  const expiresAt = Math.floor(Date.now() / 1000) + ttl;

  return cloudinary.utils.private_download_url(params.publicId, params.format, {
    resource_type: params.resourceType,
    type: "authenticated",
    expires_at: expiresAt,
    attachment: false,
  });
}

export async function deletePrivateDocumentAsset(params: {
  publicId: string;
  resourceType: "raw" | "image";
}): Promise<boolean> {
  if (!isCloudinaryConfigured()) {
    return false;
  }
  const res = await cloudinary.uploader.destroy(params.publicId, {
    resource_type: params.resourceType,
    type: "authenticated",
    invalidate: true,
  });
  return res?.result === "ok" || res?.result === "not found";
}
