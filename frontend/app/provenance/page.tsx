"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  ChevronDown,
  Award,
  Eye,
  MapPin,
  Calendar,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { ArchivalDossierModal } from "@/components/ArchivalDossierModal";
import { CuratedAsset } from "@/lib/types";
import { MagneticButton, Reveal } from "@/components/motion";
import { VERIFICATION_STAGE_DEFINITIONS } from "@/lib/disclosures";

const SAMPLE_DOSSIER_SPECIMEN: CuratedAsset = {
  id: "sample-dossier-01",
  slug: "sample-mewar-court-miniature",
  title: "Sample: Royal Procession Folio — Mewar Court Atelier (Illustrative Demo)",
  makerOrArtist: "Mewar Court Atelier (Illustrative Record)",
  year: "Circa 1760",
  category: "fine-art",
  categoryLabel: "Fine Art & Miniatures",
  referenceNumber: "DEMO-REF-1760-01",
  dimensionsOrSpecs: "Mineral pigments & burnished gold on layered wasli paper, 31 × 23 cm",
  conditionSummary: "Sample record illustrating how pigment, paper, and border integrity are logged.",
  provenanceSummary: "Illustrative three-generation provenance chain format for demonstration.",
  provenanceStatus: "Pending Verification",
  verificationStatus: "Seller Documentation",
  valuationMinUSD: 120000,
  valuationMaxUSD: 165000,
  isFeatured: false,
  isPrivateSale: true,
  isDemonstration: true,
  image: "/images/museum/mewar-court.jpg",
  galleryImages: ["/images/museum/mewar-court.jpg"],
  summary:
    "Illustrative sample demonstrating how DARBAAR structures archival dossiers, condition scorecards, and external laboratory references.",
  historicalContext:
    "This demonstration entry illustrates our standard documentation format before private inspection.",
  specimenDetails: {
    conditionScorecard: {
      overallGrade: "Sample Archive Format (Demo)",
      preservationScore: 94,
      caseOrSupport: "Multi-layered wasli intact; original cinnabar-red margin preserved without modern trim.",
      dialOrSurface: "Mineral lapis and gold leaf legible; minor aged craquelure consistent with 18th-century binding.",
      movementOrStructure: "Reverse Devanagari court inventory inscription translated and photographed under raking light.",
      originalityRating: "Illustrative Sample Record (Demo)",
      inspectionLocation: "Independent Specialist Desk (Sample)",
    },
    provenanceTimeline: [
      {
        year: "c. 1760",
        location: "Udaipur Court Atelier (Illustrative)",
        description: "Recorded in sample palace inventory format with Devanagari folio numbering.",
        documentationType: "Archival Folio Inscription",
        isVerified: true,
      },
      {
        year: "1968",
        location: "Private Family Collection (Illustrative)",
        description: "Catalogued in private estate ledger with dated customs clearance manifest.",
        documentationType: "Estate Ledger & Export Manifest",
        isVerified: true,
      },
      {
        year: "2026",
        location: "DARBAAR Sample Verification Dossier",
        description: "Non-invasive Raman pigment check and UV surface map completed for sample preview.",
        documentationType: "Independent Laboratory Report (Sample)",
        isVerified: true,
      },
    ],
    independentInspector: "External Conservation & Spectrometry Partner (Sample)",
    inspectionDate: "Sample Dossier • 2026",
    dossierReference: "DARBAAR-DEMO-2026-01",
    availableReports: [
      "Raman Pigment Spectrometry Summary (Sample)",
      "Raking-Light Surface & Margin Condition Map (Sample)",
      "Devanagari Inscription Translation Sheet (Sample)",
    ],
  },
};

const FAQ_ITEMS = [
  {
    q: "How much are DARBAAR's fees?",
    a: "We work on a transparent private-treaty commission agreed upfront in writing—typically between 5% and 10% depending on asset value and sourcing scope. There are no hidden buyer premiums, and independent third-party laboratory or archive extract fees are billed transparently at actual cost.",
  },
  {
    q: "How does the NDA and confidentiality process work?",
    a: "Before sharing high-resolution condition files, ownership ledgers, or private seller identities, both parties sign a mutual Non-Disclosure Agreement. When submitting items to brand archives or scientific labs, client identities remain anonymous behind DARBAAR principal reference numbers.",
  },
  {
    q: "Who performs the scientific authentication?",
    a: "DARBAAR coordinates verification but does not self-certify. Timepieces are sent to manufacturer heritage departments (for Extracts from the Archives) and independent watchmakers; paintings and antiquities are reviewed by external art historians, gemmologists, and conservation laboratories using spectrometry and microscopy.",
  },
  {
    q: "Are the sample dossiers and catalogue listings live or demonstration?",
    a: "Any entry badged 'Demo' or 'Sample' is an illustrative template showing exactly how we document pieces before an acquisition. Live private sourcing mandates and consignment inquiries submitted through our forms are handled directly by our advisory desk.",
  },
];

export default function ProvenancePage() {
  const { openInquiryModal } = useDarbaar();
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="w-full bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#F7F5F0] border-b border-[#E5E5EA] py-16 sm:py-24 lg:py-28">
        <div className="darbaar-container space-y-4">
          <div className="max-w-3xl space-y-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
              Academic &amp; Archival Standards
            </span>
            <h1 className="text-[clamp(2.15rem,4.6vw,4rem)] font-serif text-[#111111] font-normal leading-tight darbaar-balance">
              Provenance &amp; Authentication Standards
            </h1>
            <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
              In rare art and vintage horology, verifiable history protects both cultural value and capital. Here is exactly how DARBAAR documents every piece.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 darbaar-container space-y-20">
        {/* Framework Checklist */}
        <div className="space-y-6 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-serif text-[#111111]">Our Due Diligence Framework</h2>
          <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
            Every specimen goes through multi-source checks coordinated with brand archives, independent horological technicians, gemmological institutes, and specialist historians.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            {[
              "Title and ownership history verification",
              "Cultural heritage & export compliance screening",
              "Infrared reflectography and pigment spectrometry",
              "Microscopic movement and case geometry diagnostics",
              "Extract from the Archives coordination",
              "Written physical condition scorecards",
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-start space-x-2.5 p-4 bg-[#F7F5F0] border border-[#E5E5EA]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#263A31] flex-shrink-0 mt-0.5" />
                <span className="text-xs text-[#111111] font-light">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Clear Verification Stage Transparency */}
        <div className="space-y-6 border-t border-[#E5E5EA] pt-16">
          <div className="max-w-3xl space-y-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
              Verification Transparency
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#111111]">
              How Verification Statuses Are Distinguished
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
              Uploading photographs or seller statements never marks an asset as verified. Verified badges are shown only when an authorized independent assessment or archival confirmation is recorded.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VERIFICATION_STAGE_DEFINITIONS.map((item) => (
              <div key={item.stage} className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] space-y-1.5">
                <h3 className="text-xs font-serif font-semibold text-[#111111] uppercase tracking-wider">
                  {item.stage}
                </h3>
                <p className="text-xs text-[#686868] font-light leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Provenance Dossier & Sample Condition Report Previews */}
        <div className="space-y-8 border-t border-[#E5E5EA] pt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
                Look Inside Our Documentation (Illustrative Sample)
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif text-[#111111]">
                Sample Provenance Dossier &amp; Condition Report
              </h2>
            </div>
            <MagneticButton>
              <button
                type="button"
                onClick={() => setSampleModalOpen(true)}
                className="darbaar-gold-sweep min-h-[44px] inline-flex items-center space-x-2 px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
              >
                <Award className="w-4 h-4 text-[#C4AC79]" />
                <span>Open Full PDF Dossier Preview</span>
              </button>
            </MagneticButton>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sample Provenance Dossier Card */}
            <Reveal direction="up" className="lg:col-span-6 bg-[#F7F5F0] border border-[#E5E5EA] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-[#8C7243]" />
                  <span className="text-xs uppercase tracking-[0.18em] font-semibold text-[#111111]">
                    Sample Provenance Dossier
                  </span>
                </div>
                <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#5A5A5A] font-mono">
                  DEMO-REF-1760-01
                </span>
              </div>

              <div className="space-y-4">
                {SAMPLE_DOSSIER_SPECIMEN.specimenDetails.provenanceTimeline.map((row, idx) => (
                  <div key={idx} className="p-3.5 bg-white border border-[#E5E5EA] space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-serif font-bold text-[#263A31]">{row.year}</span>
                      <span className="text-[10px] text-[#5A5A5A] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#8C7243]" />
                        {row.location}
                      </span>
                    </div>
                    <p className="text-[#111111] font-light leading-relaxed">{row.description}</p>
                    <p className="text-[10px] font-mono text-[#8C7243]">
                      Evidence: {row.documentationType}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Sample Physical Condition Report Card */}
            <Reveal direction="up" delay={0.1} className="lg:col-span-6 bg-[#F7F5F0] border border-[#E5E5EA] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-4">
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4 text-[#8C7243]" />
                  <span className="text-xs uppercase tracking-[0.18em] font-semibold text-[#111111]">
                    Sample Condition Report
                  </span>
                </div>
                <span className="text-lg font-serif font-bold text-[#263A31]">
                  94 / 100
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 bg-white border border-[#E5E5EA]">
                  <span className="text-[10px] uppercase tracking-wider text-[#5A5A5A] block">
                    Support / Margin Integrity
                  </span>
                  <p className="text-[#111111] font-light mt-1">
                    {SAMPLE_DOSSIER_SPECIMEN.specimenDetails.conditionScorecard.caseOrSupport}
                  </p>
                </div>
                <div className="p-3.5 bg-white border border-[#E5E5EA]">
                  <span className="text-[10px] uppercase tracking-wider text-[#5A5A5A] block">
                    Pigment &amp; Surface Analysis
                  </span>
                  <p className="text-[#111111] font-light mt-1">
                    {SAMPLE_DOSSIER_SPECIMEN.specimenDetails.conditionScorecard.dialOrSurface}
                  </p>
                </div>
                <div className="p-3.5 bg-white border border-[#E5E5EA]">
                  <span className="text-[10px] uppercase tracking-wider text-[#5A5A5A] block">
                    Epigraphic &amp; Reverse Inspection
                  </span>
                  <p className="text-[#111111] font-light mt-1">
                    {SAMPLE_DOSSIER_SPECIMEN.specimenDetails.conditionScorecard.movementOrStructure}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-[#5A5A5A]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#263A31]" />
                    External Specialist Lab Format (Demo)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#8C7243]" />
                    Sample Template • 2026
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="space-y-6 border-t border-[#E5E5EA] pt-16 max-w-4xl">
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
              Client Questions Answered Plainly
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#111111]">
              Fees, Confidentiality &amp; Authentication FAQ
            </h2>
          </div>

          <div className="divide-y divide-[#E5E5EA] border border-[#E5E5EA] bg-[#F7F5F0]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              const questionId = `faq-question-${idx}`;
              const answerId = `faq-answer-${idx}`;
              return (
                <div key={idx}>
                  <button
                    id={questionId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[52px] px-5 sm:px-6 py-4 flex items-center justify-between text-left gap-4 hover:bg-white/60 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-serif text-[#111111] font-medium">
                      {item.q}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-4 h-4 text-[#8C7243] flex-shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    id={answerId}
                    role="region"
                    aria-labelledby={questionId}
                    hidden={!isOpen}
                    className="px-5 sm:px-6 pb-5 text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-[68ch]"
                  >
                    {item.a}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clear non-fabrication disclosure */}
        <div className="p-6 bg-[#F7F5F0] border-l-4 border-[#A68A55] text-xs text-[#5A5A5A] space-y-2">
          <p className="font-semibold text-[#111111]">Declaration of Integrity:</p>
          <p className="font-light leading-relaxed max-w-[75ch]">
            DARBAAR does not fabricate condition scores, ownership timelines, or inspection credentials. Authentication opinions are coordinated with independent, accredited specialists and laboratories. Sample reports above are marked &ldquo;Demo&rdquo; to illustrate our documentation structure honestly.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="darbaar-gold-sweep min-h-[44px] inline-flex items-center text-xs uppercase tracking-[0.18em] font-medium text-[#263A31] py-2"
            >
              Request Documentation for a Live Mandate →
            </button>
          </div>
        </div>
      </section>

      <ArchivalDossierModal
        asset={SAMPLE_DOSSIER_SPECIMEN}
        isOpen={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
      />
    </div>
  );
}
