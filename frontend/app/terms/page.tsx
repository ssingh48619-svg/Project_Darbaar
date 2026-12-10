import React from "react";
import Link from "next/link";
import { ESCROW_SETTLEMENT_DISCLOSURE } from "@/lib/disclosures";

export default function TermsPage() {
  return (
    <div className="w-full bg-white min-h-screen py-16 sm:py-24">
      <div className="darbaar-container">
        <div className="max-w-4xl space-y-8">
          <div className="border-b border-[#E5E5EA] pb-6 space-y-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
              Legal &amp; Governance
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-[#111111]">
              Terms of Advisory, Buyer &amp; Consignment Conditions
            </h1>
            <p className="text-xs text-[#686868]">Last Updated: December 2026 • Working Draft for Legal Review</p>
          </div>

          <div className="p-4 bg-[#F7F5F0] border-l-4 border-[#A68A55] text-xs text-[#5A5A5A] leading-relaxed space-y-1">
            <strong className="text-[#111111] block">Working Legal Draft — Qualified Counsel Review Required</strong>
            <p>
              This document summarizes DARBAAR&apos;s intended operating framework across private advisory, buyer terms, seller consignment terms, and cancellation disclosures. Bracketed items and governing law provisions require review and finalization by qualified legal counsel before binding commercial execution.
            </p>
          </div>

          {/* Concise Executive Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">Platform Role</span>
              <p className="text-[#111111] font-medium">Advisory &amp; Coordination Only</p>
              <p className="text-[#686868] font-light">
                DARBAAR is not a bank, custodian, escrow agent, or self-certifying authentication authority.
              </p>
            </div>
            <div className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">Settlement</span>
              <p className="text-[#111111] font-medium">Licensed Third Parties</p>
              <p className="text-[#686868] font-light">{ESCROW_SETTLEMENT_DISCLOSURE}</p>
            </div>
            <div className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">Demonstration Assets</span>
              <p className="text-[#111111] font-medium">Illustrative Only</p>
              <p className="text-[#686868] font-light">
                Sample dossiers and entries marked Demonstration are illustrative templates, not stock for sale.
              </p>
            </div>
          </div>

          {/* Structured Sections + Expandable Legal Clauses */}
          <div className="space-y-4 text-xs sm:text-sm text-[#686868] font-light leading-relaxed">
            <section className="p-5 border border-[#E5E5EA] bg-white space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">1. Scope of Services &amp; Demonstration Disclosures</h2>
              <p>
                DARBAAR operates as a private luxury asset advisory and intermediary platform facilitating confidential buyer enquiries, consignment intake discussions, preliminary documentation review, and referrals to independent third-party specialists. DARBAAR does not operate a banking, deposit-taking, investment management, vault custody, or regulated escrow service.
              </p>
              <p>
                Entries badged &ldquo;Demonstration&rdquo; or &ldquo;Sample&rdquo; are illustrative presentations showing documentation structure and do not represent live available inventory. Unless an item displays an explicit, authorized verification record, its verification status is &ldquo;Not yet established.&rdquo;
              </p>
            </section>

            <details open className="p-5 border border-[#E5E5EA] bg-[#F7F5F0]/50">
              <summary className="cursor-pointer text-base font-serif text-[#111111] font-semibold">
                2. Buyer Terms (Enquiry, Inspection, Purchase &amp; Settlement)
              </summary>
              <div className="mt-3 space-y-3">
                <p>
                  <strong className="text-[#111111]">a. Enquiries &amp; Non-Binding Previews:</strong> Submitting an enquiry or requesting documentation is non-binding. Indicative valuation ranges are preliminary estimates for orientation, not firm offers or financial guarantees.
                </p>
                <p>
                  <strong className="text-[#111111]">b. Asset Representations &amp; Verification Status:</strong> Seller-provided descriptions and photographs are clearly labeled as seller submissions. DARBAAR distinguishes seller records, preliminary document review, and external expert opinions. Buyers should review all independent reports prior to entering a contract.
                </p>
                <p>
                  <strong className="text-[#111111]">c. Inspection Arrangements:</strong> Physical viewings in listed expansion markets (Geneva, London, New York, Singapore, Mumbai, Dubai) are partner-coordinated by advance appointment following mutual KYC and scheduling confirmation.
                </p>
                <p>
                  <strong className="text-[#111111]">d. Purchase &amp; Settlement Process:</strong> Confirmed acquisitions are documented in separate written private treaty agreements executed by buyer and seller. {ESCROW_SETTLEMENT_DISCLOSURE} Neither buyer nor seller should remit transaction funds to unauthorized accounts.
                </p>
              </div>
            </details>

            <details className="p-5 border border-[#E5E5EA] bg-[#F7F5F0]/50">
              <summary className="cursor-pointer text-base font-serif text-[#111111] font-semibold">
                3. Seller Agreement &amp; Consignment Terms
              </summary>
              <div className="mt-3 space-y-3">
                <p>
                  <strong className="text-[#111111]">a. Asset Submission &amp; Ownership Warranty:</strong> By submitting an asset for consignment consideration, the seller represents and warrants that they hold lawful title, free of undisclosed liens, theft claims, or unlawful export restrictions, and are authorized to sell.
                </p>
                <p>
                  <strong className="text-[#111111]">b. Documentation &amp; Verification Process:</strong> Sellers must provide accurate condition disclosures and available provenance documents. Uploading documents does not automatically mark an item verified; independent third-party authentication or inspection costs, where applicable, are agreed in writing in advance.
                </p>
                <p>
                  <strong className="text-[#111111]">c. Commission, Duration &amp; Withdrawal:</strong>{" "}
                  <span className="italic text-[#8C7243]">
                    [Requires Legal Counsel &amp; Commercial Confirmation: Advisory/consignment commission rates, exclusive marketing term (e.g., 90–180 days), expense reimbursement caps, and early withdrawal notice periods are set per executed written consignment mandate.]
                  </span>
                </p>
                <p>
                  <strong className="text-[#111111]">d. Settlement &amp; Tax Responsibilities:</strong> {ESCROW_SETTLEMENT_DISCLOSURE} Sellers and buyers remain solely responsible for their respective taxes, customs duties, and export/import permits unless explicitly stated otherwise in the written sale agreement.
                </p>
              </div>
            </details>

            <details className="p-5 border border-[#E5E5EA] bg-[#F7F5F0]/50">
              <summary className="cursor-pointer text-base font-serif text-[#111111] font-semibold">
                4. Returns &amp; Cancellation Policy
              </summary>
              <div className="mt-3 space-y-3">
                <p>
                  <strong className="text-[#111111]">a. Pre-Contract Enquiries &amp; Appointments:</strong> Prospective buyers or sellers may withdraw an unexecuted enquiry or reschedule an inspection appointment prior to executing a bilateral sale contract, subject only to any expressly agreed third-party inspection or logistics fees already incurred in writing.
                </p>
                <p>
                  <strong className="text-[#111111]">b. Private Treaty Finality &amp; Material Discrepancies:</strong> Executed private treaty sales are generally final upon inspection sign-off and completion of third-party settlement, subject to the express written terms of the bilateral purchase agreement. Claims regarding material undisclosed misdescription or forgery must follow the evidentiary and timeframe procedures stated in that agreement.
                </p>
                <p>
                  <strong className="text-[#111111]">c. Mandatory Consumer Law Carve-Out:</strong>{" "}
                  <span className="italic text-[#8C7243]">
                    [Requires Legal Counsel Review: Statutory distance-selling, cooling-off, or consumer protection rights vary by country and buyer status (consumer vs. commercial/collector). Nothing in these draft terms waives non-excludable statutory rights where applicable.]
                  </span>
                </p>
              </div>
            </details>

            <section className="p-5 border border-[#E5E5EA] bg-white space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">5. Independent Opinions &amp; Disclaimer of Guarantees</h2>
              <p>
                External authentication opinions, condition notes, and archive extracts represent professional assessments as of their date of issue based on available materials and specialist examination. DARBAAR makes no guarantee of future investment appreciation, liquidity, or risk-free acquisition.
              </p>
            </section>

            <section className="p-5 border border-[#E5E5EA] bg-white space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">6. Governing Law &amp; Related Policies</h2>
              <p>
                <span className="italic text-[#8C7243]">
                  [Requires Legal Counsel Review: Final governing law, corporate contracting entity registration details, and dispute-resolution forum must be inserted once finalized by legal counsel.]
                </span>{" "}
                For further information, review our{" "}
                <Link href="/privacy" className="text-[#263A31] underline font-medium">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/cookies" className="text-[#263A31] underline font-medium">
                  Cookie Policy
                </Link>{" "}
                or write to{" "}
                <a href="mailto:darbaar3001@gmail.com" className="text-[#263A31] underline font-medium">
                  darbaar3001@gmail.com
                </a>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
