"use client";

import React from "react";
import { BookOpen, Shield, Layers, Scale } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { SERVICE_CLASSIFICATIONS } from "@/lib/disclosures";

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
              Private Collection Advisory
            </h1>
            <p className="text-sm sm:text-base text-[#686868] font-light leading-relaxed max-w-[65ch]">
              Structured advisory covering acquisition due diligence, provenance documentation review, independent expert coordination, and collection organization.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-20 darbaar-container space-y-12 sm:space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
                <BookOpen className="w-5 h-5 text-[#A68A55]" />
              </div>
              <span className="px-2.5 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Currently Operational
              </span>
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Provenance Documentation Review</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Reviewing inscriptions, seller-provided records, export manifests, and historical reference catalogues to organize clear ownership chronologies and flag gaps before transaction.
            </p>
          </div>

          <div className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
                <Shield className="w-5 h-5 text-[#A68A55]" />
              </div>
              <span className="px-2.5 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Partner-Enabled
              </span>
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Independent Expert Coordination</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Coordinating optional third-party material inspections, horological evaluations, conservation assessments, and manufacturer archive extract applications with external specialists.
            </p>
          </div>

          <div id="collection" className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
                <Layers className="w-5 h-5 text-[#A68A55]" />
              </div>
              <span className="px-2.5 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Planned / Digital Operational
              </span>
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Collection Organization &amp; Planning</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Digital portfolio cataloguing and preservation planning today, alongside planned expansion integrations with external storage and conservation providers.
            </p>
          </div>

          <div id="valuations" className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
                <Scale className="w-5 h-5 text-[#A68A55]" />
              </div>
              <span className="px-2.5 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Partner-Enabled
              </span>
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Valuation Coordination</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Preparing indicative market benchmark summaries and coordinating formal insurance or estate valuations with external appraisers when required.
            </p>
          </div>
        </div>

        {/* Service Availability Matrix */}
        <div className="border border-[#E5E5EA] bg-[#F7F5F0] p-6 sm:p-8 space-y-4">
          <h2 className="text-base sm:text-lg font-serif text-[#111111]">
            Service Availability Classification
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(["Currently Operational", "Partner-Enabled", "Planned"] as const).map((tier) => (
              <div key={tier} className="bg-white border border-[#E5E5EA] p-4 space-y-2">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-[#A68A55] block">
                  {tier}
                </span>
                <ul className="space-y-2 text-xs text-[#686868] font-light">
                  {SERVICE_CLASSIFICATIONS.filter((s) => s.tier === tier).map((item) => (
                    <li key={item.id}>
                      <strong className="text-[#111111] font-medium block">{item.name}</strong>
                      <span>{item.summary}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => openInquiryModal()}
            className="w-full sm:w-auto min-h-[44px] px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
          >
            Initiate Advisory Enquiry
          </button>
        </div>
      </section>
    </div>
  );
}

