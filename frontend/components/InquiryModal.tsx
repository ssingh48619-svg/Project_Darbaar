"use client";

import React, { useState } from "react";
import {
  X,
  Shield,
  Lock,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { darbaarApi } from "@/lib/api";
import { PLANNED_EXPANSION_CITIES, ESCROW_SETTLEMENT_DISCLOSURE } from "@/lib/disclosures";

const INTEREST_OPTIONS = [
  { id: "fine-art", label: "Fine Art & Miniatures", sub: "Mughal, Rajasthani & Modernist works" },
  { id: "timepieces", label: "Rare Timepieces", sub: "High complications & independent horology" },
  { id: "collectibles", label: "Heritage Collectibles", sub: "Court blades, Kundan jewels & bronzes" },
  { id: "advisory", label: "Collection Advisory", sub: "Provenance, valuation & succession" },
] as const;

const BUDGET_OPTIONS = [
  "$25,000 – $100,000",
  "$100,000 – $500,000",
  "$500,000 – $2,000,000",
  "$2,000,000+",
];

const ENGAGEMENT_OPTIONS = [
  "Acquisition",
  "Private Viewing",
  "Consignment",
  "Provenance Research",
];

export function InquiryModal() {
  const { inquiryOpen, inquiryAsset, closeInquiryModal } = useDarbaar();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [department, setDepartment] = useState<string>(inquiryAsset?.category || "fine-art");
  const [inquiryType, setInquiryType] = useState("Acquisition");
  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[1]);
  const [preferredSalon, setPreferredSalon] = useState("Mumbai");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [ndaAgreed, setNdaAgreed] = useState(true);

  const [submitted, setSubmitted] = useState(false);
  const [referenceCode, setReferenceCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!inquiryOpen) return null;

  const activeDept = inquiryAsset?.category || department;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!fullName.trim() || !email.trim()) {
      setErrorMessage("Please provide your full name and confidential email address.");
      return;
    }

    setErrorMessage("");
    setLoading(true);

    const enrichedNotes = `Budget Range: ${budgetRange}. ${
      message || `Private ${inquiryType.toLowerCase()} mandate for ${inquiryAsset?.title || activeDept}.`
    }`;

    try {
      const res = await darbaarApi.enquiries.create({
        assetId: inquiryAsset?.id,
        assetTitle: inquiryAsset?.title || `Private ${inquiryType} — ${activeDept}`,
        department: activeDept as "fine-art" | "timepieces" | "collectibles" | "advisory",
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        preferredSalon,
        inquiryType,
        message: enrichedNotes,
        confidentialNotes: enrichedNotes,
        confidentialityAgreed: ndaAgreed,
      });

      const backendRef = res?.enquiry?.referenceNumber || res?.enquiry?.id;
      if (!res?.success || !backendRef) {
        throw new Error("Enquiry submission could not be confirmed by the server.");
      }

      setReferenceCode(String(backendRef));
      setSubmitted(true);
    } catch (err: any) {
      console.error("[InquiryModal] Submission failed:", err?.message || err);
      setErrorMessage(
        err?.message ||
          "Unable to transmit your confidential request right now. Your entered details have been preserved."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setStep(1);
    setFullName("");
    setEmail("");
    setPhone("");
    setMessage("");
    setErrorMessage("");
    closeInquiryModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#FFFFFF] border border-[#E5E5EA] shadow-2xl my-2 sm:my-8 overflow-hidden rounded-sm flex flex-col max-h-[94vh] sm:max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-[#E5E5EA] bg-[#F7F5F0]">
          <div className="flex items-center space-x-2 text-[#263A31] min-w-0">
            <Shield className="w-4 h-4 text-[#A68A55] flex-shrink-0" />
            <span className="text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] font-medium truncate">
              DARBAAR Private Appointment
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="p-2 text-[#686868] hover:text-[#111111] transition-colors rounded-full hover:bg-[#EAE5DC] flex-shrink-0"
            aria-label="Close Inquiry Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicator */}
        {!submitted && (
          <div className="px-4 sm:px-8 pt-4 pb-2 bg-[#FFFFFF] border-b border-[#E5E5EA]/70">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#5A5A5A] mb-2">
              <span className={step >= 1 ? "text-[#263A31] font-semibold" : ""}>01. Interest</span>
              <span className={step >= 2 ? "text-[#263A31] font-semibold" : ""}>02. Budget &amp; Salon</span>
              <span className={step === 3 ? "text-[#263A31] font-semibold" : ""}>03. Contact</span>
            </div>
            <div className="w-full h-[2px] bg-[#E5E5EA]">
              <div
                className="h-full bg-[#A68A55] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: step === 1 ? "33.3%" : step === 2 ? "66.6%" : "100%" }}
              />
            </div>
          </div>
        )}

        {/* Modal Content */}
        <div data-lenis-prevent="" className="p-4 sm:p-8 overflow-y-auto">
          {submitted ? (
            <div className="py-8 sm:py-10 text-center space-y-5">
              <div className="w-16 h-16 bg-[#263A31]/10 text-[#263A31] rounded-full flex items-center justify-center mx-auto border border-[#A68A55]/40">
                <CheckCircle2 className="w-8 h-8 text-[#263A31]" />
              </div>

              <div className="space-y-2">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
                  Appointment Logged • Ref #{referenceCode}
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif text-[#111111]">
                  Thank You, {fullName}
                </h3>
                <p className="text-xs sm:text-sm text-[#5A5A5A] max-w-md mx-auto leading-relaxed font-light">
                  Your private request has been received by our advisory desk. A Senior Partner will reply confidentially to{" "}
                  <strong className="text-[#111111] font-medium">{email}</strong> within 24 hours.
                </p>
              </div>

              <div className="max-w-md mx-auto p-4 bg-[#F7F5F0] border border-[#E5E5EA] text-left text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#5A5A5A]">Area of Interest:</span>
                  <span className="font-medium text-[#111111] uppercase text-[11px]">{activeDept}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5A5A]">Budget Corridor:</span>
                  <span className="font-medium text-[#111111]">{budgetRange}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5A5A]">Preferred Salon:</span>
                  <span className="font-medium text-[#263A31]">{preferredSalon}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] px-7 py-3 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                >
                  Return to DARBAAR
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {inquiryAsset && (
                <div className="p-3 bg-[#F7F5F0] border border-[#E5E5EA] text-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7243] block font-medium">
                    Subject Piece:
                  </span>
                  <div className="font-serif text-[#111111] text-sm mt-0.5">
                    {inquiryAsset.title} — {inquiryAsset.makerOrArtist} ({inquiryAsset.year})
                  </div>
                  <span className="text-[11px] text-[#5A5A5A]">
                    Ref: {inquiryAsset.referenceNumber}
                  </span>
                </div>
              )}

              {/* STEP 1: AREA OF INTEREST & ENGAGEMENT */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-serif text-[#111111]">
                      What are you looking to explore?
                    </h3>
                    <p className="text-xs text-[#5A5A5A] font-light mt-1">
                      Select a primary discipline and nature of consultation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {INTEREST_OPTIONS.map((opt) => {
                      const active = activeDept === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDepartment(opt.id)}
                          className={`min-h-[64px] p-4 border text-left transition-colors ${
                            active
                              ? "border-[#263A31] bg-[#263A31] text-white"
                              : "border-[#E5E5EA] bg-[#F7F5F0] text-[#111111] hover:border-[#A68A55]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-serif font-medium">{opt.label}</span>
                            {active && <Sparkles className="w-3.5 h-3.5 text-[#C4AC79]" />}
                          </div>
                          <span
                            className={`text-[11px] block mt-1 ${
                              active ? "text-[#EAE5DC]/80" : "text-[#5A5A5A]"
                            }`}
                          >
                            {opt.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                      Mandate Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {ENGAGEMENT_OPTIONS.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setInquiryType(type)}
                          className={`min-h-[44px] px-3 py-2 text-xs border text-left transition-colors ${
                            inquiryType === type
                              ? "border-[#263A31] bg-[#263A31]/10 text-[#263A31] font-semibold"
                              : "border-[#E5E5EA] bg-white text-[#5A5A5A] hover:border-[#A68A55]"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center space-x-2 px-7 py-3 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                    >
                      <span>Continue to Budget</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C4AC79]" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: BUDGET RANGE & PREFERRED CITY */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-serif text-[#111111]">
                      Target Range &amp; Preferred City
                    </h3>
                    <p className="text-xs text-[#5A5A5A] font-light mt-1">
                      This helps us route your enquiry directly to our advisory desk.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                      Indicative Budget / Asset Range
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {BUDGET_OPTIONS.map((range) => (
                        <button
                          key={range}
                          type="button"
                          onClick={() => setBudgetRange(range)}
                          className={`min-h-[46px] px-4 py-2.5 text-xs border text-left transition-colors ${
                            budgetRange === range
                              ? "border-[#263A31] bg-[#263A31] text-white font-medium"
                              : "border-[#E5E5EA] bg-[#F7F5F0] text-[#111111] hover:border-[#A68A55]"
                          }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                      Preferred City (Planned Markets • By Appointment)
                    </label>
                    <select
                      value={preferredSalon}
                      onChange={(e) => setPreferredSalon(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2.5 text-xs border border-[#E5E5EA] focus:border-[#A68A55] focus:outline-none bg-white text-[#111111]"
                    >
                      {PLANNED_EXPANSION_CITIES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-[#686868] font-light leading-relaxed pt-1">
                      Listed cities represent planned expansion markets. Physical inspections or viewings are partner-coordinated by prior confirmation. {ESCROW_SETTLEMENT_DISCLOSURE}
                    </p>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="min-h-[44px] inline-flex items-center justify-center space-x-1.5 px-5 py-2.5 text-xs uppercase tracking-wider text-[#5A5A5A] border border-[#E5E5EA] hover:text-[#111111]"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="min-h-[46px] inline-flex items-center justify-center space-x-2 px-7 py-3 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                    >
                      <span>Continue to Contact</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C4AC79]" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: CONFIDENTIAL CONTACT DETAILS */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-serif text-[#111111]">
                      Confidential Contact Details
                    </h3>
                    <p className="text-xs text-[#5A5A5A] font-light mt-1">
                      All submissions remain private and protected under mutual confidentiality.
                    </p>
                  </div>

                  {errorMessage && (
                    <div className="p-3 bg-red-50 text-red-700 text-xs border border-red-200">
                      {errorMessage}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase tracking-wider text-[#111111] font-medium">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full min-h-[44px] px-3 py-2 text-xs border border-[#E5E5EA] focus:border-[#A68A55] focus:outline-none bg-white text-[#111111]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] uppercase tracking-wider text-[#111111] font-medium">
                        Confidential Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@domain.com"
                        className="w-full min-h-[44px] px-3 py-2 text-xs border border-[#E5E5EA] focus:border-[#A68A55] focus:outline-none bg-white text-[#111111]"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[11px] uppercase tracking-wider text-[#111111] font-medium">
                        Telephone (Optional, with Country Code)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98... / +41 22..."
                        className="w-full min-h-[44px] px-3 py-2 text-xs border border-[#E5E5EA] focus:border-[#A68A55] focus:outline-none bg-white text-[#111111]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] uppercase tracking-wider text-[#111111] font-medium">
                      Notes or Specific References
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Specify watch references, schools of painting, or viewing dates..."
                      className="w-full px-3 py-2 text-xs border border-[#E5E5EA] focus:border-[#A68A55] focus:outline-none bg-white text-[#111111]"
                    ></textarea>
                  </div>

                  <div className="flex items-start space-x-2.5 pt-1">
                    <input
                      type="checkbox"
                      id="ndaCheckbox"
                      checked={ndaAgreed}
                      onChange={(e) => setNdaAgreed(e.target.checked)}
                      className="mt-1 accent-[#263A31]"
                    />
                    <label htmlFor="ndaCheckbox" className="text-[11px] text-[#5A5A5A] font-light leading-snug">
                      I understand that DARBAAR treats all client correspondence under mutual non-disclosure and never shares data with third parties.
                    </label>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="min-h-[44px] inline-flex items-center justify-center space-x-1.5 px-5 py-2.5 text-xs uppercase tracking-wider text-[#5A5A5A] border border-[#E5E5EA] hover:text-[#111111]"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>

                    <button
                      type="submit"
                      disabled={loading || !ndaAgreed}
                      className="min-h-[46px] inline-flex items-center justify-center space-x-2 px-7 py-3 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-all disabled:opacity-50"
                    >
                      {loading ? (
                        <span>Transmitting...</span>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 text-[#C4AC79]" />
                          <span>Confirm Appointment Request</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
