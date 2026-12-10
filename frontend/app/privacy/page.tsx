import React from "react";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="w-full bg-white min-h-screen py-16 sm:py-24">
      <div className="darbaar-container">
        <div className="max-w-4xl space-y-8">
          <div className="border-b border-[#E5E5EA] pb-6 space-y-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
              Legal &amp; Governance
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-[#111111]">
              Privacy &amp; Client Discretion Policy
            </h1>
            <p className="text-xs text-[#686868]">Last Updated: December 2026 • Working Draft for Legal Review</p>
          </div>

          <div className="p-4 bg-[#F7F5F0] border-l-4 border-[#A68A55] text-xs text-[#5A5A5A] leading-relaxed">
            <strong className="text-[#111111] block mb-1">Draft Working Policy — Pending Legal Counsel Review</strong>
            This Privacy Policy is structured as a working transparency document and requires formal legal review to align lawful bases, cross-border data transfer mechanisms, and statutory rights notices under applicable laws (such as India&apos;s DPDP Act, UK/EU GDPR, or Swiss FADP).
          </div>

          <div className="space-y-6 text-xs sm:text-sm text-[#686868] font-light leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">1. Commitment to Discretion</h2>
              <p>
                DARBAAR (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;the Platform&rdquo;) handles client correspondence and asset enquiries under strict confidentiality expectations. We do not sell, rent, or publicly publish client identities, mandate details, or submitted contact records.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">2. Personal Data Collected</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-[#111111]">Account &amp; Identity Data:</strong> Full name, email address, optional telephone number, preferred currency, hashed credentials, and OTP verification records.
                </li>
                <li>
                  <strong className="text-[#111111]">Enquiry &amp; Advisory Correspondence:</strong> City preference, acquisition interests, consignment descriptions, and notes submitted through enquiry forms.
                </li>
                <li>
                  <strong className="text-[#111111]">Asset &amp; Ownership Documentation:</strong> Asset photographs and supporting ownership or provenance files provided by sellers or advisors during review.
                </li>
                <li>
                  <strong className="text-[#111111]">Technical &amp; Security Metadata:</strong> IP address, browser headers, and audit event logs generated to prevent abuse, rate-limit authentication endpoints, and protect account integrity.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">3. Purpose of Processing</h2>
              <p>
                Data is processed to operate client accounts, authenticate users via one-time verification codes, respond to acquisition and consignment enquiries, coordinate preliminary documentation review, maintain security audit logs, and meet applicable identity/compliance screening obligations.{" "}
                <span className="italic text-[#8C7243]">
                  [Requires Legal Counsel Review: Formal specification of legal bases under applicable data-protection regimes.]
                </span>
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">4. Third-Party Service Providers &amp; Independent Specialists</h2>
              <p>
                To deliver the platform and coordinate requested advisory services, relevant information may be processed by trusted technical infrastructure providers (hosting, database, transactional email transport, and image storage) or shared strictly on an as-needed basis with independent authentication specialists, inspection partners, or licensed third-party settlement providers selected for a transaction. Where external specialists evaluate an object, DARBAAR seeks to limit shared client identifiers to reference numbers unless direct contracting is required.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">5. Document Handling &amp; Security Safeguards</h2>
              <p>
                Passwords and verification tokens are stored using salted cryptographic hashing. Platform communications use TLS-encrypted transport and role-based access controls restricting administrative views to authorized personnel. No digital system is completely immune to risk, and uploaded seller files remain subject to confidential review rather than public display unless separately authorized.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">6. Data Retention</h2>
              <p>
                We retain account, enquiry, and audit records only as long as reasonably necessary to respond to requests, maintain platform security, and fulfill legal or contractual obligations.{" "}
                <span className="italic text-[#8C7243]">
                  [Requires Legal Counsel Review: Specific statutory retention durations by jurisdiction.]
                </span>
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">7. Client Rights &amp; Privacy Contact</h2>
              <p>
                Depending on your jurisdiction, you may request access to, correction of, or deletion of personal data held by DARBAAR, or withdraw consent where processing relies on consent. Please direct privacy enquiries to{" "}
                <a href="mailto:darbaar3001@gmail.com" className="text-[#263A31] underline font-medium">
                  darbaar3001@gmail.com
                </a>
                . See also our{" "}
                <Link href="/cookies" className="text-[#263A31] underline font-medium">
                  Cookie &amp; Browser Storage Policy
                </Link>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
