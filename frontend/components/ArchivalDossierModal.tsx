"use client";

import React from "react";
import { X, Printer, ShieldCheck, CheckCircle2, Award } from "lucide-react";
import { CuratedAsset } from "@/lib/types";
import { resolveVerificationDisplay } from "@/lib/disclosures";

interface ArchivalDossierModalProps {
  asset: CuratedAsset | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ArchivalDossierModal({ asset, isOpen, onClose }: ArchivalDossierModalProps) {
  if (!isOpen || !asset) return null;

  const { specimenDetails } = asset;
  const verification = resolveVerificationDisplay(asset);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white text-[#111111] border border-[#A68A55]/40 shadow-2xl my-2 sm:my-8 overflow-hidden rounded-xs flex flex-col max-h-[94vh]">
        {/* Top Control Bar (Hidden during Print) */}
        <div className="no-print flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[#E5E5EA] bg-[#F7F5F0] gap-2">
          <div className="flex items-center space-x-2 text-[#263A31] min-w-0">
            <Award className="w-4 h-4 text-[#A68A55] flex-shrink-0" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] font-semibold truncate">
              Official Archival Dossier & Certificate of Examination
            </span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 px-2.5 sm:px-4 py-1.5 text-[10px] sm:text-xs uppercase tracking-wider font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-[#C4AC79]" />
              <span className="hidden sm:inline">Print / Save PDF</span>
              <span className="sm:hidden">Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-[#686868] hover:text-[#111111] transition-colors rounded-full hover:bg-[#EAE5DC]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Archival Certificate Body */}
        <div data-lenis-prevent="" className="overflow-y-auto p-4 sm:p-10 md:p-14 space-y-6 sm:space-y-10 print-dossier bg-[#FFFFFF] relative overflow-x-hidden">
          {/* Subtle Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] overflow-hidden">
            <span className="text-5xl sm:text-8xl md:text-9xl font-serif tracking-[0.25em] sm:tracking-[0.3em] uppercase text-black rotate-[-25deg] whitespace-nowrap">
              DARBAAR
            </span>
          </div>

          {/* Certificate Header */}
          <div className="text-center space-y-2 border-b-2 border-[#A68A55] pb-8 relative">
            <span className="text-[10px] uppercase tracking-[0.35em] text-[#A68A55] font-semibold block">
              {asset.isDemonstration
                ? "Demonstration Documentation Format (Sample)"
                : "DARBAAR Record & Documentation Summary"}
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif tracking-[0.2em] text-[#111111] uppercase">
              DARBAAR
            </h1>
            <p className="text-[9px] tracking-[0.3em] uppercase text-[#686868]">
              Where Heritage Meets Rarity • Private Advisory Platform
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-block px-3 py-1 text-[10px] uppercase tracking-[0.2em] bg-[#F7F5F0] border border-[#E5E5EA] font-mono text-[#263A31]">
                Ref: {specimenDetails.dossierReference}
              </span>
              <span className="inline-block px-3 py-1 text-[10px] uppercase tracking-[0.16em] bg-white border border-[#A68A55]/50 text-[#111111]">
                {verification.label}
              </span>
            </div>
          </div>

          {/* Specimen Identification */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-b border-[#E5E5EA] pb-8">
            <div className="sm:col-span-2 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">
                Catalogue Inscription
              </span>
              <h2 className="text-2xl font-serif text-[#111111]">{asset.title}</h2>
              <p className="text-xs text-[#686868]">
                Atelier / Master: <span className="text-[#111111] font-medium">{asset.makerOrArtist}</span> • Year: <span className="text-[#111111] font-medium">{asset.year}</span>
              </p>
              <p className="text-xs text-[#686868]">
                Reference: <span className="font-mono text-[#111111]">{asset.referenceNumber}</span> | Category: {asset.categoryLabel}
              </p>
            </div>
            <div className="bg-[#F7F5F0] p-4 border border-[#E5E5EA] flex flex-col justify-between">
              <span className="text-[10px] uppercase tracking-wider text-[#686868]">Examination Location</span>
              <p className="text-xs font-serif font-medium text-[#111111]">{specimenDetails.conditionScorecard.inspectionLocation}</p>
              <span className="text-[10px] text-[#A68A55] mt-2 block">Date: {specimenDetails.inspectionDate}</span>
            </div>
          </div>

          {/* Physical Condition Scorecard */}
          <div className="space-y-4 border-b border-[#E5E5EA] pb-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#111111] flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-[#A68A55] flex-shrink-0" />
                <span>Physical Examination Scorecard</span>
              </h3>
              <span className="text-base sm:text-lg font-serif font-bold text-[#263A31]">
                {specimenDetails.conditionScorecard.preservationScore > 0
                  ? `${specimenDetails.conditionScorecard.preservationScore} / 100 (${specimenDetails.conditionScorecard.overallGrade})`
                  : specimenDetails.conditionScorecard.overallGrade}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-[#F7F5F0] border border-[#E5E5EA]">
                <span className="text-[10px] uppercase tracking-wider text-[#686868] block">Case / Support Surface:</span>
                <p className="font-light mt-0.5 text-[#111111]">{specimenDetails.conditionScorecard.caseOrSupport}</p>
              </div>
              <div className="p-3 bg-[#F7F5F0] border border-[#E5E5EA]">
                <span className="text-[10px] uppercase tracking-wider text-[#686868] block">Dial / Face Luminescence:</span>
                <p className="font-light mt-0.5 text-[#111111]">{specimenDetails.conditionScorecard.dialOrSurface}</p>
              </div>
              <div className="p-3 bg-[#F7F5F0] border border-[#E5E5EA]">
                <span className="text-[10px] uppercase tracking-wider text-[#686868] block">Movement / Calibre Integrity:</span>
                <p className="font-light mt-0.5 text-[#111111]">{specimenDetails.conditionScorecard.movementOrStructure}</p>
              </div>
              <div className="p-3 bg-[#F7F5F0] border border-[#E5E5EA]">
                <span className="text-[10px] uppercase tracking-wider text-[#686868] block">Originality Assessment:</span>
                <p className="font-medium mt-0.5 text-[#263A31]">{specimenDetails.conditionScorecard.originalityRating}</p>
              </div>
            </div>
          </div>

          {/* Documented Provenance Chronology */}
          <div className="space-y-4 border-b border-[#E5E5EA] pb-8">
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#111111]">
              Documented Ownership Chronology (Provenance Chain)
            </h3>

            <div className="space-y-3">
              {specimenDetails.provenanceTimeline.length === 0 ? (
                <div className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] text-xs text-[#686868]">
                  Verification status: Not yet established.
                </div>
              ) : (
                specimenDetails.provenanceTimeline.map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 p-3 bg-[#F7F5F0] border border-[#E5E5EA] text-xs">
                    <div className="sm:w-16 font-serif font-bold text-[#263A31] text-sm flex-shrink-0">
                      {item.year}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#111111]">{item.location}</span>
                        <span className={`text-[10px] font-medium flex items-center space-x-1 ${item.isVerified ? "text-emerald-800" : "text-[#686868]"}`}>
                          {item.isVerified && <CheckCircle2 className="w-3 h-3" />}
                          <span>{item.isVerified ? "Recorded External Verification" : "Preliminary / Seller Record"}</span>
                        </span>
                      </div>
                      <p className="text-[#686868] font-light">{item.description}</p>
                      <p className="text-[10px] text-[#A68A55] font-mono">Source: {item.documentationType}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Authorization / Status Footer */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-xs text-[#111111] font-serif">External Specialist / Inspector</p>
              <p className="text-xs text-[#686868] font-light">
                {specimenDetails.independentInspector || "Not yet assigned"}
              </p>
              <p className="text-[10px] text-[#A68A55]">
                {verification.isVerified ? "Independent Assessment on Record" : "Verification status: Not yet established."}
              </p>
            </div>

            <div className="w-32 h-32 border-2 border-[#A68A55] rounded-full flex flex-col items-center justify-center text-center p-2 text-[#A68A55]">
              <span className="text-[8px] uppercase tracking-[0.2em] font-bold">DARBAAR</span>
              <span className="text-[7px] uppercase tracking-wider text-[#263A31] my-0.5 font-semibold">
                {asset.isDemonstration
                  ? "DEMO FORMAT"
                  : verification.isVerified
                  ? "VERIFIED RECORD"
                  : "UNVERIFIED DRAFT"}
              </span>
              <span className="text-[7px] font-mono text-[#686868]">{specimenDetails.dossierReference}</span>
            </div>

            <div className="space-y-1 text-center sm:text-right">
              <p className="text-xs text-[#111111] font-serif">DARBAAR Advisory Record</p>
              <p className="text-xs text-[#686868] font-light">Informational Documentation Summary</p>
              <p className="text-[10px] text-[#263A31] font-mono">
                {asset.isDemonstration ? "DEMONSTRATION" : verification.label}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

