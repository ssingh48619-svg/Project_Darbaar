import { z } from "zod";

const assetImageSchema = z
  .string()
  .trim()
  .min(1, "Valid image URL or asset path is required")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://") || val.startsWith("/images/"),
    "Image must be a valid https URL or /images/ asset path"
  );

const assetBodyBaseSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  slug: z.string().trim().min(2).max(200).optional(),
  makerOrArtist: z.string().trim().min(2, "Maker or artist is required").max(160),
  year: z.string().trim().max(60).optional(),
  category: z.enum(["fine-art", "timepieces", "collectibles", "private-sales"]),
  categoryLabel: z.string().trim().max(120).optional(),
  referenceNumber: z.string().trim().min(2, "Reference number is required").max(80),
  dimensionsOrSpecs: z.string().trim().max(500).optional(),
  conditionSummary: z.string().trim().max(2000).optional(),
  provenanceSummary: z.string().trim().max(2000).optional(),
  provenanceStatus: z
    .enum(["Documented", "Private Estate", "Archival Verified", "Palace Heritage", "Pending Verification"])
    .optional(),
  verificationStatus: z
    .enum([
      "Seller Documentation",
      "Preliminary Review",
      "Third-Party Assessment",
      "Independent Authentication",
      "Verified Provenance",
      "Pending Verification",
      "Not Yet Established",
    ])
    .optional(),
  valuationMinUSD: z.number().nonnegative().max(1000000000),
  valuationMaxUSD: z.number().nonnegative().max(1000000000),
  isFeatured: z.boolean().optional(),
  isPrivateSale: z.boolean().optional(),
  isDemonstration: z.boolean().optional(),
  image: assetImageSchema,
  galleryImages: z.array(assetImageSchema).max(20).optional(),
  summary: z.string().trim().max(4000).optional(),
  historicalContext: z.string().trim().max(6000).optional(),
  specimenDetails: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
});

export const CreateAssetSchema = z.object({
  body: assetBodyBaseSchema
    .strict()
    .refine(
      (data) => data.valuationMaxUSD >= data.valuationMinUSD,
      "Maximum valuation must be greater than or equal to minimum valuation"
    ),
});

export const UpdateAssetSchema = z.object({
  body: assetBodyBaseSchema
    .partial()
    .strict()
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one updatable asset field must be provided"
    )
    .refine(
      (data) =>
        data.valuationMinUSD === undefined ||
        data.valuationMaxUSD === undefined ||
        data.valuationMaxUSD >= data.valuationMinUSD,
      "Maximum valuation must be greater than or equal to minimum valuation"
    ),
});

const numericQueryParam = z
  .string()
  .trim()
  .regex(/^\d+(\.\d+)?$/, "Must be a valid non-negative number")
  .transform((val) => Number(val));

export const ListAssetsQuerySchema = z.object({
  query: z
    .object({
      search: z.string().trim().max(120).optional(),
      category: z
        .enum(["all", "fine-art", "timepieces", "collectibles", "private-sales"])
        .optional(),
      department: z.string().trim().max(60).optional(),
      minPrice: numericQueryParam.optional(),
      maxPrice: numericQueryParam.optional(),
      condition: z.string().trim().max(60).optional(),
      verificationStatus: z
        .enum([
          "all",
          "Seller Documentation",
          "Preliminary Review",
          "Third-Party Assessment",
          "Independent Authentication",
          "Verified Provenance",
          "Pending Verification",
          "Not Yet Established",
        ])
        .optional(),
      provenanceStatus: z
        .enum([
          "all",
          "Documented",
          "Private Estate",
          "Archival Verified",
          "Palace Heritage",
          "Pending Verification",
        ])
        .optional(),
      isDemonstration: z.enum(["true", "false"]).optional(),
      listingType: z.enum(["all", "demonstration", "genuine"]).optional(),
      isFeatured: z.enum(["true", "false"]).optional(),
      isPrivateSale: z.enum(["true", "false"]).optional(),
      sort: z.enum(["newest", "price-asc", "price-desc", "alpha"]).optional(),
      page: z
        .string()
        .trim()
        .regex(/^[1-9]\d*$/, "Page must be a positive integer")
        .transform((v) => Number(v))
        .refine((v) => v <= 1000, "Page cannot exceed 1000")
        .optional(),
      limit: z
        .string()
        .trim()
        .regex(/^[1-9]\d*$/, "Limit must be a positive integer")
        .transform((v) => Number(v))
        .refine((v) => v >= 1 && v <= 24, "Limit must be between 1 and 24")
        .optional(),
      exclude: z.string().trim().max(160).optional(),
    })
    .strict()
    .refine(
      (q) =>
        q.minPrice === undefined ||
        q.maxPrice === undefined ||
        q.maxPrice >= q.minPrice,
      "maxPrice must be greater than or equal to minPrice"
    ),
});

export const AssetIdParamSchema = z.object({
  params: z.object({
    id: z
      .string()
      .trim()
      .min(1, "Asset identifier is required")
      .max(160, "Asset identifier too long")
      .refine(
        (val) => /^[a-f0-9]{24}$/i.test(val) || /^[a-z0-9-]+$/i.test(val),
        "Invalid asset identifier format"
      ),
  }),
});

export const CollectionItemSchema = z.object({
  body: z.object({
    assetId: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{24}$/i, "A valid 24-character assetId is required"),
  }),
});
