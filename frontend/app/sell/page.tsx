"use client";

import React from "react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { ESCROW_SETTLEMENT_DISCLOSURE } from "@/lib/disclosures";

export default function SellPage() {
  const { openInquiryModal } = useDarbaar();

  return (
    <div className="w-full bg-white min-h-screen">
      <section className="bg-[#263A31] text-white py-12 sm:py-20 lg:py-24 border-b border-[#1B2A23]">
        <div className="darbaar-container">
          <div className="max-w-3xl space-y-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#C4AC79] font-semibold block">
              Consignment &amp; Private Treaty
            </span>
            <h1 className="text-[clamp(1.85rem,4vw,3.15rem)] font-serif font-normal leading-tight darbaar-balance">
              Consign With DARBAAR
            </h1>
            <p className="text-sm sm:text-base text-[#EAE5DC]/80 font-light leading-relaxed max-w-[65ch]">
              Confidential private consignment coordination connecting collectors and family estates directly with vetted buyers outside public auction channels.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 darbaar-container space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="min-w-0 p-6 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-serif text-[#A68A55] font-semibold">STAGE 01</span>
              <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Currently Operational
              </span>
            </div>
            <h2 className="text-lg font-serif text-[#111111]">Preliminary Review</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Submit seller photographs, ownership declarations, and supporting records under mutual non-disclosure for an initial review and indicative valuation discussion.
            </p>
          </div>

          <div className="min-w-0 p-6 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-serif text-[#A68A55] font-semibold">STAGE 02</span>
              <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Partner-Enabled
              </span>
            </div>
            <h2 className="text-lg font-serif text-[#111111]">Independent Assessment</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Where required, DARBAAR coordinates third-party physical inspection, specialist authentication, and condition reporting through external specialists. Document upload alone does not establish verification.
            </p>
          </div>

          <div className="min-w-0 p-6 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-serif text-[#A68A55] font-semibold">STAGE 03</span>
              <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Partner-Enabled
              </span>
            </div>
            <h2 className="text-lg font-serif text-[#111111]">Private Introduction &amp; Settlement</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Confidential presentation to prospective buyers under written bilateral terms. {ESCROW_SETTLEMENT_DISCLOSURE}
            </p>
          </div>
        </div>

        <details className="max-w-4xl mx-auto p-5 bg-[#F7F5F0] border border-[#E5E5EA] text-xs text-[#686868]">
          <summary className="cursor-pointer font-semibold text-[#111111] uppercase tracking-wider text-[11px]">
            Consignment Terms &amp; Settlement Responsibility Summary
          </summary>
          <p className="mt-3 font-light leading-relaxed">
            DARBAAR acts strictly as a consignment and advisory intermediary and does not hold client funds, operate banking or custodial accounts, or provide regulated escrow services. Commission structures, consignment duration, and withdrawal terms are established in each written consignment agreement prior to placement. See our{" "}
            <a href="/terms" className="text-[#263A31] underline font-medium">
              Terms &amp; Consignment Agreement
            </a>{" "}
            for full details.
          </p>
        </details>

        <div className="text-center pt-4 sm:pt-6">
          <button
            type="button"
            onClick={() => openInquiryModal()}
            className="w-full sm:w-auto min-h-[44px] px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
          >
            Submit an Asset for Private Valuation
          </button>
        </div>
      </section>
    </div>
  );
}

