"use client";

import React from "react";
import { BookOpen, Shield, Layers, Scale, Sparkles } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";

export default function AdvisoryPage() {
  const { openInquiryModal } = useDarbaar();

  return (
    <div className="w-full bg-white min-h-screen">
      <section className="bg-[#F7F5F0] border-b border-[#E5E5EA] py-12 sm:py-20 lg:py-24">
        <div className="darbaar-container">
          <div className="max-w-3xl space-y-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
              Private Client Advisory
            </span>
            <h1 className="text-[clamp(1.85rem,4vw,3.15rem)] font-serif text-[#111111] font-normal leading-tight darbaar-balance">
              Advisory & Collection Stewardship
            </h1>
            <p className="text-sm sm:text-base text-[#686868] font-light leading-relaxed max-w-[65ch]">
              We provide fiduciary-grade guidance across acquisition due diligence, independent authentication coordination, provenance reconstruction, and multi-generational collection preservation.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-20 darbaar-container space-y-12 sm:space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
              <BookOpen className="w-5 h-5 text-[#A68A55]" />
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Provenance Archival Research</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Deciphering royal Persian and Devanagari inscriptions, cross-referencing toshakhana records, colonial customs ledgers, and auction archive catalogues to establish unbroken title and authentic cultural heritage standing.
            </p>
          </div>

          <div className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
              <Shield className="w-5 h-5 text-[#A68A55]" />
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Independent Laboratory Coordination</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Facilitating scientific condition testing, metallurgical analysis of wootz steel, carbon dating of wasli supports, and manufacturer register extracts with accredited global specialists.
            </p>
          </div>

          <div id="collection" className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
              <Layers className="w-5 h-5 text-[#A68A55]" />
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Collection Management & Vaulting</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Digital cataloguing, high-resolution condition imaging, conservation planning, and secure vault liaison in Geneva and Singapore Free Ports.
            </p>
          </div>

          <div id="valuations" className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
              <Scale className="w-5 h-5 text-[#A68A55]" />
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Valuation Coordination</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Coordinating insurance and estate appraisals with certified valuation fellows, distinguishing current replacement cost from private treaty realization values.
            </p>
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => openInquiryModal()}
            className="w-full sm:w-auto min-h-[44px] px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
          >
            Retain DARBAAR Advisory Desk
          </button>
        </div>
      </section>
    </div>
  );
}

