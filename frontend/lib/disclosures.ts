import type { CuratedAsset, VerificationStatusType } from "./types";

/**
 * Standardized Phase B Brand Credibility, Service Classification, and Disclosures
 */

export const ESCROW_SETTLEMENT_DISCLOSURE =
  "Settlement may be coordinated through independently selected and appropriately licensed third-party providers, subject to their terms, availability, and applicable regulations.";

export type ServiceAvailabilityTier =
  | "Currently Operational"
  | "Partner-Enabled"
  | "Planned";

export interface ServiceClassificationItem {
  id: string;
  name: string;
  tier: ServiceAvailabilityTier;
  summary: string;
}

export const SERVICE_CLASSIFICATIONS: ServiceClassificationItem[] = [
  {
    id: "acquisition-advisory",
    name: "Private Acquisition Advisory & Sourcing Enquiries",
    tier: "Currently Operational",
    summary:
      "Direct advisory consultations, confidential client enquiries, and bespoke acquisition search requests handled by RAVO.",
  },
  {
    id: "consignment-intake",
    name: "Consignment Enquiries & Preliminary Documentation Review",
    tier: "Currently Operational",
    summary:
      "Initial review of seller-submitted photographs, ownership summaries, and catalogue intake enquiries under confidentiality protocols.",
  },
  {
    id: "specialist-authentication",
    name: "Independent Expert Assessment & Archive Extracts",
    tier: "Partner-Enabled",
    summary:
      "Physical condition inspections, specialist conservation reviews, and manufacturer archive extract requests coordinated through external specialists and institutions.",
  },
  {
    id: "settlement-coordination",
    name: "Third-Party Settlement Coordination",
    tier: "Partner-Enabled",
    summary: ESCROW_SETTLEMENT_DISCLOSURE,
  },
  {
    id: "expansion-markets",
    name: "Dedicated Viewing Salons & Vault Custody Integrations",
    tier: "Planned",
    summary:
      "Geneva, London, New York, Singapore, Mumbai, and Dubai represent planned expansion markets; in-person viewings or custody arrangements are only arranged by advance partner appointment.",
  },
];

export const PLANNED_EXPANSION_CITIES = [
  { value: "Mumbai", label: "Mumbai — Planned Market (By Appointment)" },
  { value: "Geneva", label: "Geneva — Planned Expansion Market" },
  { value: "London", label: "London — Planned Expansion Market" },
  { value: "New York", label: "New York — Planned Expansion Market" },
  { value: "Singapore", label: "Singapore — Planned Expansion Market" },
  { value: "Dubai", label: "Dubai — Planned Expansion Market" },
] as const;

export const VERIFICATION_STAGE_DEFINITIONS = [
  {
    stage: "Seller-Provided Documentation",
    description:
      "Initial photographs, ownership statements, and supporting records uploaded by a consignor or seller. Does not constitute independent authentication.",
  },
  {
    stage: "Preliminary Document Review",
    description:
      "Internal screening by RAVO for completeness of submission fields and consistency before external referral.",
  },
  {
    stage: "Third-Party Expert Assessment",
    description:
      "Condition or historical examination conducted by an independent specialist, horologist, or art historian engaged externally.",
  },
  {
    stage: "Independent Authentication",
    description:
      "Written opinion or manufacturer extract obtained directly from an independent heritage department, laboratory, or recognized authority.",
  },
  {
    stage: "Verified Provenance",
    description:
      "Corroborated ownership chronology supported by documented external evidence and recorded in an authorized verification dossier.",
  },
  {
    stage: "Pending Verification",
    description:
      "Awaiting external specialist review, archive response, or supporting ownership documentation.",
  },
] as const;

export interface VerificationDisplay {
  isVerified: boolean;
  label: string;
  detail: string;
}

const INSPECTOR_PLACEHOLDER_PATTERNS = [
  "not yet",
  "unassigned",
  "pending",
  "tbd",
  "darbaar curatorial directorate",
  "ravo curatorial directorate",
];

/**
 * Resolves verification status conservatively: only shows a verified badge when an
 * explicit verification record and verified evidence exist; otherwise states that
 * verification has not yet been established.
 */
export function resolveVerificationDisplay(asset?: CuratedAsset | null): VerificationDisplay {
  if (!asset) {
    return {
      isVerified: false,
      label: "Verification status: Not yet established.",
      detail: "No verified authentication or provenance dossier is attached to this entry.",
    };
  }

  const explicitStatus: VerificationStatusType | undefined = asset.verificationStatus;
  const timeline = asset.specimenDetails?.provenanceTimeline || [];
  const hasVerifiedTimelineEntry = timeline.some((entry) => entry.isVerified === true);
  const inspector = (asset.specimenDetails?.independentInspector || "").trim();
  const hasExternalInspector =
    inspector.length > 0 &&
    !INSPECTOR_PLACEHOLDER_PATTERNS.some((p) => inspector.toLowerCase().includes(p));

  const isFormallyEstablished =
    !asset.isDemonstration &&
    (explicitStatus === "Verified Provenance" || explicitStatus === "Independent Authentication") &&
    hasVerifiedTimelineEntry &&
    hasExternalInspector;

  if (isFormallyEstablished) {
    return {
      isVerified: true,
      label: explicitStatus!,
      detail: `Supported by recorded external review (${inspector}).`,
    };
  }

  if (asset.isDemonstration) {
    return {
      isVerified: false,
      label: "Demonstration Sample (Not Verified Stock)",
      detail: "Illustrative documentation structure only; not a certified or available asset.",
    };
  }

  if (explicitStatus && explicitStatus !== "Not Yet Established") {
    return {
      isVerified: false,
      label: `Verification stage: ${explicitStatus}`,
      detail: "Seller submissions and preliminary checks are not independent authentication.",
    };
  }

  return {
    isVerified: false,
    label: "Verification status: Not yet established.",
    detail: "Independent authentication and external provenance verification have not yet been recorded.",
  };
}
