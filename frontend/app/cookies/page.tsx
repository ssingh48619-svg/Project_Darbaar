import React from "react";

export default function CookiesPage() {
  return (
    <div className="w-full bg-white min-h-screen py-16 sm:py-24">
      <div className="darbaar-container">
        <div className="max-w-4xl space-y-8">
          <div className="border-b border-[#E5E5EA] pb-6 space-y-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
              Legal &amp; Governance
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-[#111111]">
              Cookie &amp; Browser Storage Policy
            </h1>
            <p className="text-xs text-[#686868]">Last Updated: December 2026 • Working Draft for Legal Review</p>
          </div>

          <div className="p-4 bg-[#F7F5F0] border-l-4 border-[#A68A55] text-xs text-[#5A5A5A] leading-relaxed">
            <strong className="text-[#111111] block mb-1">Legal Counsel Review Notice</strong>
            This Cookie Policy is a working operational disclosure pending formal review by qualified counsel across applicable user jurisdictions.
          </div>

          <div className="space-y-6 text-xs sm:text-sm text-[#686868] font-light leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">1. Overview</h2>
              <p>
                DARBAAR uses strictly necessary session cookies and limited browser storage mechanisms to keep authentication secure and remember display preferences such as currency and theme mode.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">2. Essential Cookies &amp; Local Storage Currently Used</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-[#111111]">Authentication Cookie (<code>darbaar_token</code>):</strong> HTTP-only session credential issued upon verified sign-in to maintain authenticated access and protect against unauthorized API requests.
                </li>
                <li>
                  <strong className="text-[#111111]">Interface Preferences (<code>darbaar_currency</code>, <code>darbaar_theme</code>):</strong> Stored locally in your browser so currency conversion and light/dark reading mode persist across visits.
                </li>
                <li>
                  <strong className="text-[#111111]">Introductory Session Flag (<code>sessionStorage</code>):</strong> Prevents the opening visual preloader from replaying repeatedly during the same browser session.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">3. Analytics &amp; Marketing Cookies</h2>
              <p>
                DARBAAR does not currently deploy third-party advertising trackers or behavioral retargeting cookies.{" "}
                <span className="italic text-[#8C7243]">
                  [Requires Legal Counsel Review: Prior to enabling any optional analytics or performance cookies in EEA, UK, or other consent-regulated jurisdictions, a compliant prior-consent banner and preference manager must be activated.]
                </span>
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-serif text-[#111111] font-semibold">4. Managing Preferences</h2>
              <p>
                You can clear cookies or disable browser storage at any time via your browser privacy settings. Disabling essential authentication cookies will prevent sign-in to account and administration pages. For questions, contact{" "}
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
