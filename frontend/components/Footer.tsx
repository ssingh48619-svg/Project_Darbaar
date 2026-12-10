"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ShieldCheck, Mail, Globe, ArrowUpRight } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { DarbaarCrest } from "@/components/DarbaarCrest";
import { MagneticButton } from "@/components/motion";
import { ESCROW_SETTLEMENT_DISCLOSURE } from "@/lib/disclosures";
import {
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

// Tweakable Footer Animation Constants
const FOOTER_CREST_SCALE_START = 0.9;
const FOOTER_CREST_DURATION = 1.15;
const FOOTER_LINKS_STAGGER = 0.06;
const FOOTER_LINKS_Y_OFFSET = 20;

export function Footer() {
  const { openInquiryModal } = useDarbaar();
  const footerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    const el = footerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const crest = el.querySelector("[data-footer-crest]");
      const linkItems = el.querySelectorAll("[data-footer-link]");

      if (reducedMotion) {
        if (crest) {
          gsap.fromTo(
            crest,
            { opacity: 0 },
            {
              opacity: 1,
              duration: DARBAAR_REDUCED_DURATION,
              ease: DARBAAR_EASE,
              scrollTrigger: { trigger: crest, start: "top 92%", once: true },
            }
          );
        }
        if (linkItems.length) {
          gsap.fromTo(
            linkItems,
            { opacity: 0 },
            {
              opacity: 1,
              duration: DARBAAR_REDUCED_DURATION,
              stagger: 0.03,
              ease: DARBAAR_EASE,
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            }
          );
        }
        return;
      }

      if (crest) {
        gsap.fromTo(
          crest,
          { opacity: 0, scale: FOOTER_CREST_SCALE_START },
          {
            opacity: 1,
            scale: 1,
            duration: FOOTER_CREST_DURATION,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: { trigger: crest, start: "top 92%", once: true },
          }
        );
      }

      if (linkItems.length) {
        gsap.fromTo(
          linkItems,
          { opacity: 0, y: FOOTER_LINKS_Y_OFFSET },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            stagger: FOOTER_LINKS_STAGGER,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: { trigger: el, start: "top 82%", once: true },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <footer
      ref={footerRef}
      className="bg-[#111111] text-[#F7F5F0] border-t border-[#263A31]/40 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
    >
      {/* Upper Subtle Distinction Bar */}
      <div className="border-b border-[#263A31]/30 py-10">
        <div className="darbaar-container flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.25em] text-[#C4AC79] font-medium">
              Private Client Advisory Desk
            </p>
            <p className="text-sm text-[#EAE5DC]/85 font-light max-w-xl">
              Private acquisition advisory, consignment coordination, and documented provenance review for discerning collectors.
            </p>
          </div>
          <MagneticButton className="w-full md:w-auto">
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="darbaar-gold-sweep w-full md:w-auto min-h-[46px] inline-flex items-center justify-center space-x-2 text-xs uppercase tracking-[0.2em] text-[#111111] bg-[#C4AC79] hover:bg-[#d2bc89] px-6 py-3 font-medium transition-colors duration-500"
            >
              <span>Initiate Confidential Inquiry</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </MagneticButton>
        </div>
      </div>

      {/* Main Footer Directory: 4 cols desktop, 2 tablet, 1 phone */}
      <div className="darbaar-container py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-5 min-w-0">
            <Link
              href="/"
              data-footer-crest=""
              className="min-h-[44px] inline-flex items-center space-x-3 group"
            >
              <div className="relative p-0.5 rounded-sm bg-gradient-to-br from-[#C4AC79]/40 to-transparent flex-shrink-0">
                <DarbaarCrest className="w-10 h-10 sm:w-11 sm:h-11 shadow-md" />
              </div>
              <div>
                <span className="text-2xl font-serif tracking-[0.2em] text-white font-normal uppercase leading-tight block">
                  DARBAAR
                </span>
                <p className="text-[9px] tracking-[0.22em] text-[#C4AC79] uppercase mt-0.5">
                  Where Heritage Meets Rarity
                </p>
              </div>
            </Link>
            <p className="text-xs text-[#EAE5DC]/75 leading-relaxed font-light max-w-sm">
              Inspired by India&apos;s historic royal courts and the discretion of private auction houses. Documenting exceptional fine art, rare horology, and collectibles.
            </p>
            <div className="pt-1 flex items-start space-x-2 text-[11px] text-[#C4AC79]">
              <ShieldCheck className="w-4 h-4 text-[#C4AC79] flex-shrink-0 mt-0.5" />
              <span>Independent Expert Condition &amp; Provenance Coordination</span>
            </div>
          </div>

          {/* Column 2: Curated Fields */}
          <div className="space-y-3 min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C4AC79] font-medium">
              Curated Fields
            </p>
            <ul className="space-y-1 text-xs text-[#EAE5DC]/85 font-light">
              <li data-footer-link="">
                <Link href="/fine-art" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Fine Art &amp; Miniatures
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/timepieces" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Rare Timepieces
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/collectibles" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Antique Collectibles
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/private-sales" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Private Treaty Sales
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/sell" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Consign With DARBAAR
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Advisory & Research */}
          <div className="space-y-3 min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C4AC79] font-medium">
              Advisory &amp; Research
            </p>
            <ul className="space-y-1 text-xs text-[#EAE5DC]/85 font-light">
              <li data-footer-link="">
                <Link href="/advisory" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Acquisition Advisory
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/provenance" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Provenance &amp; Authentication
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/advisory#collection" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Collection Management
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/advisory#valuations" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Valuation Coordination
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/dashboard" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Client Vault Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: House & Governance */}
          <div className="space-y-3 min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C4AC79] font-medium">
              House &amp; Governance
            </p>
            <ul className="space-y-1 text-xs text-[#EAE5DC]/85 font-light">
              <li data-footer-link="">
                <Link href="/about" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  About DARBAAR
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/contact" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Private Appointments
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/privacy" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Privacy &amp; Discretion Policy
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/terms" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Terms, Buyer &amp; Seller Policies
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/cookies" className="darbaar-gold-sweep min-h-[44px] inline-flex items-center hover:text-white transition-colors break-words">
                  Cookie &amp; Storage Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Planned Markets & Compliance Disclosure */}
        <div className="mt-12 sm:mt-16 pt-8 border-t border-white/10 text-[11px] text-[#EAE5DC]/75 space-y-4 leading-relaxed font-light">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#C4AC79]">
              <Globe className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="uppercase tracking-widest text-[10px]">Planned Expansion Markets (By Appointment):</span>
              <span className="text-white/85 break-words">
                Mumbai • Geneva • London • New York • Singapore • Dubai
              </span>
            </div>
            <div className="flex items-center text-[11px]">
              <a
                href="mailto:darbaar3001@gmail.com"
                className="min-h-[44px] inline-flex items-center gap-1.5 font-medium text-[#EAE5DC] hover:text-white break-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#C4AC79] flex-shrink-0" />
                <span>darbaar3001@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Essential Regulatory, Settlement & Demonstration Notice */}
          <div className="bg-[#1B2A23]/50 p-4 rounded border border-[#263A31] text-[10px] text-[#EAE5DC]/80 space-y-1.5">
            <p>
              <strong className="text-[#C4AC79]">Regulatory &amp; Demonstration Notice:</strong> DARBAAR operates as a private luxury advisory and intermediary platform. DARBAAR does not operate a banking, custodial, deposit-taking, or regulated escrow service.{" "}
              {ESCROW_SETTLEMENT_DISCLOSURE}{" "}
              Records labeled &ldquo;Demonstration&rdquo; or &ldquo;Sample&rdquo; are illustrative presentations only and not inventory for sale. Listed international cities denote planned expansion markets where in-person viewings are partner-coordinated by prior confirmation, not permanent DARBAAR-operated facilities. Independent assessments are performed by external specialists when engaged.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 text-[10px] text-[#EAE5DC]/65 text-center sm:text-left">
            <p>© 2026 DARBAAR. All rights reserved.</p>
            <p className="tracking-wider uppercase">Where Heritage Meets Rarity</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
