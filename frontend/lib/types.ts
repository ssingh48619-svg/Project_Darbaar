export type AssetCategory =
  | "fine-art"
  | "timepieces"
  | "collectibles"
  | "private-sales";

export type VerificationStatusType =
  | "Seller Documentation"
  | "Preliminary Review"
  | "Third-Party Assessment"
  | "Independent Authentication"
  | "Verified Provenance"
  | "Pending Verification"
  | "Not Yet Established";

export interface ConditionScorecard {
  overallGrade: string; // e.g. "Condition pending specialist review"
  preservationScore: number; // 0 when not yet assessed; 1-100 when assessed
  caseOrSupport: string;
  dialOrSurface: string;
  movementOrStructure: string;
  originalityRating: string;
  inspectionLocation: string; // e.g. "Not yet established"
}

export interface ProvenanceEvent {
  year: string;
  location: string;
  description: string;
  documentationType: string;
  isVerified: boolean;
}

export interface CuratedAsset {
  id: string;
  slug: string;
  title: string;
  makerOrArtist: string;
  year: number | string;
  category: AssetCategory;
  categoryLabel: string;
  referenceNumber: string;
  dimensionsOrSpecs: string;
  conditionSummary: string;
  provenanceSummary: string;
  provenanceStatus:
    | "Documented"
    | "Private Estate"
    | "Archival Verified"
    | "Palace Heritage"
    | "Pending Verification";
  verificationStatus?: VerificationStatusType;
  valuationMinUSD: number;
  valuationMaxUSD: number;
  isPrivateSale?: boolean;
  isFeatured?: boolean;
  isDemonstration: boolean;
  image: string;
  galleryImages: string[];
  summary: string;
  historicalContext: string;
  specimenDetails: {
    conditionScorecard: ConditionScorecard;
    provenanceTimeline: ProvenanceEvent[];
    independentInspector: string;
    inspectionDate: string;
    dossierReference: string;
    availableReports: string[];
  };
}

export interface AdvisoryInquiry {
  assetId?: string;
  assetTitle?: string;
  fullName: string;
  email: string;
  phone: string;
  preferredSalon: "Geneva" | "London" | "New York" | "Singapore" | "Mumbai" | "Dubai";
  inquiryType: "Acquisition" | "Advisory Consultation" | "Private Viewing" | "Consignment" | "Valuation Request";
  message: string;
  confidentialityAgreed: boolean;
}

