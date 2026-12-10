"use client";

import React, { useState } from "react";
import { Mail, CheckCircle2, Shield } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { darbaarApi } from "@/lib/api";

export default function ContactPage() {
  const { openInquiryModal } = useDarbaar();
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    corridor: "Geneva",
    interest: "Acquisition",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!formData.name.trim() || !formData.email.trim()) {
      setErrorMessage("Please enter your full name and confidential email address.");
      return;
    }

    setErrorMessage("");
    try {
      setLoading(true);
      const res = await darbaarApi.enquiries.create({
        fullName: formData.name.trim(),
        email: formData.email.trim(),
        assetTitle: "Private Viewing & Curatorial Consultation",
        department: "advisory",
        preferredSalon: formData.corridor,
        inquiryType: formData.interest,
        message: formData.message.trim() || "Contact form appointment request",
        confidentialNotes: formData.message.trim() || "Contact form appointment request",
        confidentialityAgreed: true,
      });

      const confirmedRef = res?.enquiry?.referenceNumber || res?.enquiry?.id;
      if (!res?.success || !confirmedRef) {
        throw new Error("Enquiry submission could not be confirmed by the server.");
      }

      setReferenceNumber(String(confirmedRef));
      setSubmitted(true);
    } catch (err: any) {
      console.error("[ContactPage] Enquiry submission failed:", err?.message || err);
      setErrorMessage(
        err?.message ||
          "Unable to transmit your appointment request at this time. Your entered details have been preserved."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white min-h-screen">
      <section className="bg-[#F7F5F0] border-b border-[#E5E5EA] py-12 sm:py-20 lg:py-24">
        <div className="darbaar-container">
          <div className="max-w-3xl space-y-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
              Private Communication
            </span>
            <h1 className="text-[clamp(1.85rem,4vw,3.15rem)] font-serif text-[#111111] font-normal leading-tight darbaar-balance">
              Private Appointments & Inquiries
            </h1>
            <p className="text-sm sm:text-base text-[#686868] font-light leading-relaxed max-w-[65ch]">
              All enquiries are reviewed directly by our advisory desk. Consultations are handled remotely, with in-person viewings in listed expansion markets partner-coordinated strictly by prior appointment.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-20 darbaar-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12">
          {/* Left Column: Direct Inquiries Form */}
          <div className="lg:col-span-7 min-w-0 bg-[#F7F5F0] p-5 sm:p-8 border border-[#E5E5EA]">
            {submitted ? (
              <div className="py-16 text-center space-y-4" role="status" aria-live="polite">
                <CheckCircle2 className="w-12 h-12 text-[#263A31] mx-auto" />
                <h2 className="text-2xl font-serif text-[#111111]">
                  Appointment Request Transmitted
                </h2>
                {referenceNumber && (
                  <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#263A31] bg-white inline-block px-3 py-1.5 border border-[#E5E5EA]">
                    Reference ID: {referenceNumber}
                  </p>
                )}
                <p className="text-xs text-[#686868] max-w-md mx-auto">
                  Our Senior Advisory Partner will contact you within 24 hours to confirm your private salon appointment details.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setReferenceNumber("");
                  }}
                  className="min-h-[44px] px-6 py-2.5 text-xs uppercase tracking-wider text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-serif text-[#111111]">
                  Schedule a Private Consultation
                </h2>
                <p className="text-xs text-[#686868] font-light">
                  Please provide your contact information to coordinate viewing in our planned appointment corridors.
                </p>

                {errorMessage && (
                  <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs">
                    {errorMessage}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                    placeholder="Principal Name"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                    Confidential Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    inputMode="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                    placeholder="name@domain.com"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <label htmlFor="contact-city" className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                      Preferred city (appointments are planned)
                    </label>
                    <select
                      id="contact-city"
                      value={formData.corridor}
                      onChange={(e) => setFormData({ ...formData, corridor: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                    >
                      <option value="Geneva">Geneva</option>
                      <option value="London">London</option>
                      <option value="New York">New York</option>
                      <option value="Singapore">Singapore</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Dubai">Dubai</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label htmlFor="contact-interest" className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                      Nature of Engagement
                    </label>
                    <select
                      id="contact-interest"
                      value={formData.interest}
                      onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                    >
                      <option value="Acquisition">Acquisition Inquiry</option>
                      <option value="Consignment">Consignment &amp; Consignee Valuation</option>
                      <option value="Provenance">Provenance Due Diligence</option>
                      <option value="Viewing">Private Viewing Appointment</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="text-[11px] uppercase tracking-wider text-[#111111] font-medium block">
                    Confidential Requirements
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3 py-2.5 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                    placeholder="Specify subject reference numbers or areas of interest..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[46px] py-3.5 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors disabled:opacity-50"
                >
                  {loading ? "Submitting Request..." : "Submit Confidential Request"}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Communications Information */}
          <div className="lg:col-span-5 min-w-0 space-y-6">
            <div className="p-6 bg-white border border-[#E5E5EA] space-y-4">
              <h2 className="text-xs uppercase tracking-[0.2em] text-[#A68A55] font-semibold">
                Central Advisory Communications
              </h2>
              <div className="space-y-2 text-xs text-[#111111]">
                <a href="mailto:darbaar3001@gmail.com" className="min-h-[44px] inline-flex items-center space-x-2 text-[#263A31] hover:underline font-medium break-all">
                  <Mail className="w-4 h-4 text-[#A68A55] flex-shrink-0" />
                  <span>darbaar3001@gmail.com</span>
                </a>
              </div>
            </div>

            <div className="p-6 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
              <h2 className="text-xs uppercase tracking-[0.2em] text-[#111111] font-semibold">
                Planned Expansion Markets
              </h2>
              <p className="text-xs text-[#686868] font-light leading-relaxed">
                Geneva, London, New York, Singapore, Mumbai, and Dubai represent planned markets and partner-coordinated viewing locations rather than permanent DARBAAR-operated facilities. Exact third-party viewing details are confirmed only after mutual KYC and scheduling.
              </p>
            </div>

            <div className="p-4 bg-[#263A31] text-[#F7F5F0] text-[11px] space-y-1">
              <div className="flex items-center space-x-1.5 text-[#C4AC79]">
                <Shield className="w-3.5 h-3.5" />
                <span className="font-semibold uppercase tracking-wider">Discretion Protocol</span>
              </div>
              <p className="font-light text-[#EAE5DC]/80">
                All client consultations are bound by non-disclosure agreements prior to asset inspection.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

