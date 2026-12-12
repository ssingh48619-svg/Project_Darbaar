import { ConsignmentStatusType } from "../models/Consignment";
import { UserRole } from "../models/User";

export const CONSIGNMENT_STATUSES: ConsignmentStatusType[] = [
  "Draft",
  "Submitted",
  "Under Review",
  "Documentation Required",
  "Verification Pending",
  "Approved",
  "Listed",
  "Offer Received",
  "In Negotiation",
  "Sold",
  "Closed",
  "Rejected",
  "Withdrawn",
];

type ActorCategory = "owner" | "advisor" | "admin";

interface TransitionRule {
  to: ConsignmentStatusType;
  allowedActors: ActorCategory[];
}

const TRANSITION_MAP: Record<ConsignmentStatusType, TransitionRule[]> = {
  Draft: [
    { to: "Submitted", allowedActors: ["owner", "advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  Submitted: [
    { to: "Under Review", allowedActors: ["advisor", "admin"] },
    { to: "Documentation Required", allowedActors: ["advisor", "admin"] },
    { to: "Rejected", allowedActors: ["advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  "Under Review": [
    { to: "Documentation Required", allowedActors: ["advisor", "admin"] },
    { to: "Verification Pending", allowedActors: ["advisor", "admin"] },
    { to: "Approved", allowedActors: ["advisor", "admin"] },
    { to: "Rejected", allowedActors: ["advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  "Documentation Required": [
    { to: "Under Review", allowedActors: ["owner", "advisor", "admin"] },
    { to: "Verification Pending", allowedActors: ["advisor", "admin"] },
    { to: "Rejected", allowedActors: ["advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  "Verification Pending": [
    { to: "Documentation Required", allowedActors: ["advisor", "admin"] },
    { to: "Approved", allowedActors: ["advisor", "admin"] },
    { to: "Rejected", allowedActors: ["advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  Approved: [
    { to: "Listed", allowedActors: ["advisor", "admin"] },
    { to: "Rejected", allowedActors: ["admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  Listed: [
    { to: "Offer Received", allowedActors: ["advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  "Offer Received": [
    { to: "In Negotiation", allowedActors: ["advisor", "admin"] },
    { to: "Listed", allowedActors: ["advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  "In Negotiation": [
    { to: "Sold", allowedActors: ["admin"] },
    { to: "Offer Received", allowedActors: ["advisor", "admin"] },
    { to: "Listed", allowedActors: ["advisor", "admin"] },
    { to: "Withdrawn", allowedActors: ["owner", "admin"] },
  ],
  Sold: [{ to: "Closed", allowedActors: ["admin"] }],
  Closed: [],
  Rejected: [],
  Withdrawn: [],
};

export interface TransitionValidationResult {
  allowed: boolean;
  reason?: string;
}

export function validateConsignmentTransition(params: {
  fromStatus: ConsignmentStatusType;
  toStatus: ConsignmentStatusType;
  actorRole: UserRole;
  isOwner: boolean;
}): TransitionValidationResult {
  const { fromStatus, toStatus, actorRole, isOwner } = params;

  if (fromStatus === toStatus) {
    return {
      allowed: false,
      reason: `Consignment is already in "${fromStatus}" status.`,
    };
  }

  const rules = TRANSITION_MAP[fromStatus] || [];
  const matchingRule = rules.find((r) => r.to === toStatus);
  if (!matchingRule) {
    return {
      allowed: false,
      reason: `Status transition from "${fromStatus}" to "${toStatus}" is not permitted.`,
    };
  }

  // Strictly prevent self-approval or self-listing even if a seller somehow held another non-admin flag,
  // unless an actual admin/advisor is acting in staff capacity on a third-party consignment.
  const actorCategories: ActorCategory[] = [];
  if (actorRole === "admin") actorCategories.push("admin");
  if (actorRole === "advisor") actorCategories.push("advisor");
  if (isOwner) actorCategories.push("owner");

  // Sellers may NEVER approve, verify, list, mark offer/negotiation/sold/closed, or reject their own asset
  const staffOnlyTargets: ConsignmentStatusType[] = [
    "Documentation Required",
    "Verification Pending",
    "Approved",
    "Listed",
    "Offer Received",
    "In Negotiation",
    "Sold",
    "Closed",
    "Rejected",
  ];
  if (isOwner && actorRole !== "admin" && staffOnlyTargets.includes(toStatus)) {
    return {
      allowed: false,
      reason: `Sellers are not permitted to transition their own consignment to "${toStatus}".`,
    };
  }

  const authorized = matchingRule.allowedActors.some((cat) => actorCategories.includes(cat));
  if (!authorized) {
    return {
      allowed: false,
      reason: `Insufficient permissions to transition consignment from "${fromStatus}" to "${toStatus}".`,
    };
  }

  return { allowed: true };
}
