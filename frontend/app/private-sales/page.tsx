"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { ESCROW_SETTLEMENT_DISCLOSURE } from "@/lib/disclosures";

export default function PrivateSalesPage() {
  const { openInquiryModal } = useDarbaar();

  return (
    <div className="w-full bg-white min-h-screen">
      <section className="bg-[#263A31] text-white py-12 sm:py-20 lg:py-24 border-b border-[#1B2A23]">
        <div className="darbaar-container">
          <div className="max-w-3xl space-y-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#C4AC79] font-semibold block">
              Discreet Off-Market Advisory
            </span>
            <h1 className="text-[clamp(1.85rem,4vw,3.15rem)] font-serif font-normal leading-tight darbaar-balance">
              Private Treaty Sales
            </h1>
            <p className="text-sm sm:text-base text-[#EAE5DC]/80 font-light leading-relaxed max-w-[65ch]">
              Tailored private acquisition introductions and direct consignment coordination outside public auctions, safeguarding client privacy.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-20 darbaar-container space-y-10 sm:space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-serif text-[#A68A55] font-semibold">01 / SOURCING</span>
              <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Currently Operational
              </span>
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Targeted Acquisition Advisory</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Sourcing mandates for rare mechanical watches, Indian court miniatures, and heritage collectibles through private collector networks.
            </p>
          </div>

          <div className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-serif text-[#A68A55] font-semibold">02 / CONSIGNMENT</span>
              <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Currently Operational
              </span>
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Seller Representation</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              Private introductions between consignors and prospective buyers under mutual non-disclosure agreements, avoiding public auction exposure.
            </p>
            <Link
              href="/sell"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-[11px] uppercase tracking-[0.18em] font-semibold text-[#263A31] hover:text-[#745B2D] transition-colors"
            >
              <span>Open Consignment Intake</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="min-w-0 p-6 sm:p-8 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-serif text-[#A68A55] font-semibold">03 / SETTLEMENT</span>
              <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-[#263A31]">
                Partner-Enabled
              </span>
            </div>
            <h2 className="text-xl font-serif text-[#111111] darbaar-balance">Settlement Coordination</h2>
            <p className="text-xs text-[#686868] font-light leading-relaxed">
              {ESCROW_SETTLEMENT_DISCLOSURE}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-12 bg-[#F7F5F0] border border-[#E5E5EA] text-center space-y-5 sm:space-y-6 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] darbaar-balance">
            Initiate a Confidential Sourcing or Consignment Mandate
          </h2>
          <p className="text-xs sm:text-sm text-[#686868] font-light max-w-xl mx-auto">
            Advisory consultations are handled remotely or coordinated by advance appointment in planned expansion markets (Geneva, London, New York, Singapore, Mumbai, and Dubai).
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center space-x-2 px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-[#C4AC79]" />
              <span>Request Private Sales Consultation</span>
            </button>
            <Link
              href="/sell"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center space-x-2 px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium text-[#263A31] bg-white border border-[#263A31] hover:bg-[#EAE5DC] transition-colors"
            >
              <span>Consign an Asset</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#A68A55]" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

