import { CuratedAsset } from "./types";

export function normalizeAssetRecord(item: any): CuratedAsset {
  const safeImage = item.image || item.galleryImages?.[0] || "";
  const gallery =
    Array.isArray(item.galleryImages) && item.galleryImages.length > 0
      ? item.galleryImages
      : safeImage
      ? [safeImage]
      : [];

  return {
    id: String(item._id || item.id || ""),
    slug:
      item.slug ||
      String(item.referenceNumber || item._id || item.id || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
    title: String(item.title || "Untitled Work"),
    makerOrArtist: String(item.makerOrArtist || "Attribution Unspecified"),
    year: item.year || "Date Unspecified",
    category: item.category || "fine-art",
    categoryLabel: item.categoryLabel || "Curated Category",
    referenceNumber: String(item.referenceNumber || ""),
    dimensionsOrSpecs: String(item.dimensionsOrSpecs || ""),
    conditionSummary: String(item.conditionSummary || ""),
    provenanceSummary: String(item.provenanceSummary || ""),
    provenanceStatus: item.provenanceStatus || "Pending Verification",
    verificationStatus: item.verificationStatus || "Not Yet Established",
    valuationMinUSD: Number(item.valuationMinUSD) || 0,
    valuationMaxUSD: Number(item.valuationMaxUSD) || 0,
    isFeatured: item.isFeatured ?? true,
    isPrivateSale: item.isPrivateSale ?? false,
    isDemonstration: Boolean(item.isDemonstration),
    image: safeImage,
    galleryImages: gallery,
    summary: String(item.summary || ""),
    historicalContext: String(item.historicalContext || ""),
    specimenDetails: item.specimenDetails || {
      conditionScorecard: {
        overallGrade: "Condition pending specialist review",
        preservationScore: 0,
        caseOrSupport: "Verification status: Not yet established.",
        dialOrSurface: "Verification status: Not yet established.",
        movementOrStructure: "Verification status: Not yet established.",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: `DARBAAR-REF-${String(item._id || item.id || "").slice(-4) || "01"}`,
      availableReports: [],
    },
  };
}
