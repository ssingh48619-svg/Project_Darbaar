/**
 * Controlled Demonstration Catalogue for DARBAAR Phase C.
 *
 * Strictly illustrative entries used solely to demonstrate documentation structure
 * and browsing workflows when demonstration mode is enabled.
 *
 * Guardrails:
 * - Every record carries isDemonstration: true.
 * - No fabricated seller identities, verified badges, inspection facilities, or purchase availability.
 */

export interface DemoAssetRecord {
  _id: string;
  title: string;
  slug: string;
  makerOrArtist: string;
  year: string;
  category: "fine-art" | "timepieces" | "collectibles" | "private-sales";
  categoryLabel: string;
  department: string;
  referenceNumber: string;
  dimensionsOrSpecs: string;
  conditionSummary: string;
  provenanceSummary: string;
  provenanceStatus: "Pending Verification" | "Documented" | "Private Estate" | "Archival Verified" | "Palace Heritage";
  verificationStatus:
    | "Seller Documentation"
    | "Preliminary Review"
    | "Third-Party Assessment"
    | "Independent Authentication"
    | "Verified Provenance"
    | "Pending Verification"
    | "Not Yet Established";
  valuationMinUSD: number;
  valuationMaxUSD: number;
  isFeatured: boolean;
  isPrivateSale: boolean;
  isDemonstration: true;
  image: string;
  galleryImages: string[];
  summary: string;
  historicalContext: string;
  specimenDetails: {
    conditionScorecard: {
      overallGrade: string;
      preservationScore: number;
      caseOrSupport: string;
      dialOrSurface: string;
      movementOrStructure: string;
      originalityRating: string;
      inspectionLocation: string;
    };
    provenanceTimeline: Array<{
      year: string;
      location: string;
      description: string;
      documentationType: string;
      isVerified: boolean;
    }>;
    independentInspector: string;
    inspectionDate: string;
    dossierReference: string;
    availableReports: string[];
  };
  createdAt: string;
}

export const DEMONSTRATION_ASSETS: DemoAssetRecord[] = [
  {
    _id: "690000000000000000000101",
    title: "Court Procession Study (Illustrative Mewar School Example)",
    slug: "demo-court-procession-study-mewar",
    makerOrArtist: "Udaipur Court Tradition (Illustrative Reference)",
    year: "Mid-18th Century (Illustrative)",
    category: "fine-art",
    categoryLabel: "Fine Art & Miniatures",
    department: "Fine Art",
    referenceNumber: "DEMO-FA-0101",
    dimensionsOrSpecs: "Opaque watercolour and gold on layered paper (Illustrative specifications)",
    conditionSummary: "Illustrative example showing how border condition, pigment stability, and paper fibers are summarized.",
    provenanceSummary: "Demonstration entry only — no live ownership claim or verified provenance history attached.",
    provenanceStatus: "Pending Verification",
    verificationStatus: "Not Yet Established",
    valuationMinUSD: 85000,
    valuationMaxUSD: 120000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: true,
    image: "/images/museum/mewar-court.jpg",
    galleryImages: ["/images/museum/mewar-court.jpg", "/images/museum/pahari-nurpur.jpg"],
    summary:
      "Demonstration Asset — Not available for purchase. Illustrates DARBAAR's catalogue presentation format for historic Indian court miniature paintings.",
    historicalContext:
      "Illustrative overview: Court procession folios from Western India document ceremonial architecture and natural mineral pigments. In live transactions, works undergo independent specialist review before verification status is assigned.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Illustrative Sample (Not Assessed)",
        preservationScore: 0,
        caseOrSupport: "Demonstration record — physical support inspection pending",
        dialOrSurface: "Demonstration record — surface pigment review pending",
        movementOrStructure: "Demonstration record — inscription translation pending",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: "DEMO-REF-FA-0101",
      availableReports: [],
    },
    createdAt: "2026-11-01T10:00:00.000Z",
  },
  {
    _id: "690000000000000000000102",
    title: "Pahari Ragamala Folio Study (Illustrative Kangra Tradition)",
    slug: "demo-pahari-ragamala-folio-kangra",
    makerOrArtist: "Pahari Hill Atelier Tradition (Illustrative Reference)",
    year: "Late 18th Century (Illustrative)",
    category: "fine-art",
    categoryLabel: "Fine Art & Miniatures",
    department: "Fine Art",
    referenceNumber: "DEMO-FA-0102",
    dimensionsOrSpecs: "Mineral pigments on traditional wasli paper (Illustrative)",
    conditionSummary: "Illustrative entry demonstrating documentation structure prior to external conservation review.",
    provenanceSummary: "Demonstration entry only — not held in stock and not accompanied by ownership certificates.",
    provenanceStatus: "Pending Verification",
    verificationStatus: "Seller Documentation",
    valuationMinUSD: 60000,
    valuationMaxUSD: 90000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: true,
    image: "/images/museum/pahari-nurpur.jpg",
    galleryImages: ["/images/museum/pahari-nurpur.jpg", "/images/museum/mughal-tutinama.jpg"],
    summary:
      "Demonstration Asset — Not available for purchase. Illustrates preliminary cataloging for Pahari and Rajasthani miniature compositions.",
    historicalContext:
      "Illustrative overview: Pahari painting workshops combined delicate botanical motifs with musical ragamala themes. Actual client submissions begin at seller-provided documentation stage prior to external expert assessment.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Illustrative Sample (Not Assessed)",
        preservationScore: 0,
        caseOrSupport: "Demonstration record — awaiting specialist examination",
        dialOrSurface: "Demonstration record — awaiting specialist examination",
        movementOrStructure: "Demonstration record — awaiting specialist examination",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: "DEMO-REF-FA-0102",
      availableReports: [],
    },
    createdAt: "2026-11-02T10:00:00.000Z",
  },
  {
    _id: "690000000000000000000103",
    title: "Manual-Wind Perpetual Calendar Chronograph (Illustrative Reference)",
    slug: "demo-manual-perpetual-chronograph",
    makerOrArtist: "Geneva Watchmaking Tradition (Illustrative Reference)",
    year: "Circa 1965 (Illustrative)",
    category: "timepieces",
    categoryLabel: "Rare Timepieces",
    department: "Timepieces",
    referenceNumber: "DEMO-TP-0103",
    dimensionsOrSpecs: "37mm manual-wind mechanical chronograph architecture (Illustrative)",
    conditionSummary: "Illustrative condition format tracking case hallmarks, dial originality, and calibre amplitude.",
    provenanceSummary: "Demonstration entry only — no archive extract or physical timepiece is offered for purchase.",
    provenanceStatus: "Pending Verification",
    verificationStatus: "Not Yet Established",
    valuationMinUSD: 180000,
    valuationMaxUSD: 240000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: true,
    image: "/images/editorial/watch-chronograph-2.jpg",
    galleryImages: ["/images/editorial/watch-chronograph-2.jpg", "/images/museum/watch-case.jpg"],
    summary:
      "Demonstration Asset — Not available for purchase. Shows how rare mechanical complication references and specialist extract requirements are displayed.",
    historicalContext:
      "Illustrative overview: Mid-century calendar chronographs are evaluated on case bevel preservation, dial typography, and movement serial matching via independent watchmakers and manufacturer heritage departments.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Illustrative Sample (Not Assessed)",
        preservationScore: 0,
        caseOrSupport: "Demonstration record — case geometry check pending",
        dialOrSurface: "Demonstration record — dial inspection pending",
        movementOrStructure: "Demonstration record — timing diagnostic pending",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: "DEMO-REF-TP-0103",
      availableReports: [],
    },
    createdAt: "2026-11-03T10:00:00.000Z",
  },
  {
    _id: "690000000000000000000104",
    title: "Hand-Finished Mechanical Dress Calibre (Illustrative Reference)",
    slug: "demo-hand-finished-mechanical-watch",
    makerOrArtist: "Independent Horology Tradition (Illustrative Reference)",
    year: "Late 20th Century (Illustrative)",
    category: "timepieces",
    categoryLabel: "Rare Timepieces",
    department: "Timepieces",
    referenceNumber: "DEMO-TP-0104",
    dimensionsOrSpecs: "38mm precious-metal case, hand-finished movement (Illustrative)",
    conditionSummary: "Illustrative entry outlining pre-transaction mechanical movement and serial review criteria.",
    provenanceSummary: "Demonstration entry only — illustrative market range shown for format clarity.",
    provenanceStatus: "Pending Verification",
    verificationStatus: "Preliminary Review",
    valuationMinUSD: 95000,
    valuationMaxUSD: 135000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: true,
    image: "/images/editorial/watch-mechanical-1.jpg",
    galleryImages: ["/images/editorial/watch-mechanical-1.jpg", "/images/museum/antique-watch-2.jpg"],
    summary:
      "Demonstration Asset — Not available for purchase. Demonstrates indicative multi-currency display and horological disclosure structure.",
    historicalContext:
      "Illustrative overview: Contemporary and neo-vintage independent horology emphasizes hand beveling, small-batch dials, and transparent service documentation conducted by qualified watchmakers.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Illustrative Sample (Not Assessed)",
        preservationScore: 0,
        caseOrSupport: "Demonstration record — pending independent watchmaker inspection",
        dialOrSurface: "Demonstration record — pending independent watchmaker inspection",
        movementOrStructure: "Demonstration record — pending rate test",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: "DEMO-REF-TP-0104",
      availableReports: [],
    },
    createdAt: "2026-11-04T10:00:00.000Z",
  },
  {
    _id: "690000000000000000000105",
    title: "Carved Hilt & Wootz Blade Study (Illustrative Court Armory Example)",
    slug: "demo-carved-hilt-wootz-blade",
    makerOrArtist: "Deccani & Northern Indian Armory Tradition (Illustrative Reference)",
    year: "18th Century Type (Illustrative)",
    category: "collectibles",
    categoryLabel: "Heritage Collectibles",
    department: "Collectibles",
    referenceNumber: "DEMO-HC-0105",
    dimensionsOrSpecs: "Watered steel blade and carved stone hilt type (Illustrative)",
    conditionSummary: "Illustrative listing format covering steel surface pattern, hilt carving, and scabbard notes.",
    provenanceSummary: "Demonstration entry only — no physical piece or export certificate is attached.",
    provenanceStatus: "Pending Verification",
    verificationStatus: "Not Yet Established",
    valuationMinUSD: 45000,
    valuationMaxUSD: 70000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: true,
    image: "/images/museum/khanjar-dagger.jpg",
    galleryImages: ["/images/museum/khanjar-dagger.jpg", "/images/museum/kundan-enamel.jpg"],
    summary:
      "Demonstration Asset — Not available for purchase. Presents DARBAAR's catalogue layout for historical court arms and decorative collectibles.",
    historicalContext:
      "Illustrative overview: Crucible wootz blades and carved hilts require careful metallurgical and cultural-property export screening before private placement.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Illustrative Sample (Not Assessed)",
        preservationScore: 0,
        caseOrSupport: "Demonstration record — hilt examination pending",
        dialOrSurface: "Demonstration record — blade metallurgy review pending",
        movementOrStructure: "Demonstration record — fitting integrity pending",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: "DEMO-REF-HC-0105",
      availableReports: [],
    },
    createdAt: "2026-11-05T10:00:00.000Z",
  },
  {
    _id: "690000000000000000000106",
    title: "Enamelled Kundan Regalia Study (Illustrative Heritage Jewelry Example)",
    slug: "demo-enamelled-kundan-regalia",
    makerOrArtist: "Jaipur Enamel & Goldsmith Tradition (Illustrative Reference)",
    year: "19th Century Type (Illustrative)",
    category: "collectibles",
    categoryLabel: "Heritage Collectibles",
    department: "Collectibles",
    referenceNumber: "DEMO-HC-0106",
    dimensionsOrSpecs: "High-karat gold foil work with reverse champleve enamel (Illustrative)",
    conditionSummary: "Illustrative condition template highlighting enamel integrity, gem settings, and weight.",
    provenanceSummary: "Demonstration entry only — external gemmological assessment not performed.",
    provenanceStatus: "Pending Verification",
    verificationStatus: "Pending Verification",
    valuationMinUSD: 55000,
    valuationMaxUSD: 85000,
    isFeatured: true,
    isPrivateSale: false,
    isDemonstration: true,
    image: "/images/museum/kundan-enamel.jpg",
    galleryImages: ["/images/museum/kundan-enamel.jpg", "/images/museum/chola-nataraja.jpg"],
    summary:
      "Demonstration Asset — Not available for purchase. Shows transparent separation between illustrative catalogue previews and verified stock.",
    historicalContext:
      "Illustrative overview: Reverse meenakari enamel paired with kundan-set stones relies on independent gemmological laboratories for stone origin or treatment reports.",
    specimenDetails: {
      conditionScorecard: {
        overallGrade: "Illustrative Sample (Not Assessed)",
        preservationScore: 0,
        caseOrSupport: "Demonstration record — metalwork check pending",
        dialOrSurface: "Demonstration record — enamel & gemmology check pending",
        movementOrStructure: "Demonstration record — clasp/setting check pending",
        originalityRating: "Verification status: Not yet established.",
        inspectionLocation: "Not yet established",
      },
      provenanceTimeline: [],
      independentInspector: "Not yet assigned",
      inspectionDate: "Pending",
      dossierReference: "DEMO-REF-HC-0106",
      availableReports: [],
    },
    createdAt: "2026-11-06T10:00:00.000Z",
  },
];
