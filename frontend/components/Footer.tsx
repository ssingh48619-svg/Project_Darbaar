"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ShieldCheck, Compass, Mail, Globe, ArrowUpRight } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { DarbaarCrest } from "@/components/DarbaarCrest";
import { MagneticButton } from "@/components/motion";
import { DARBAAR_EASE, DARBAAR_REDUCED_DURATION, ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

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
    <footer ref={footerRef} className="bg-[#111111] text-[#F7F5F0] border-t border-[#263A31]/40">
      {/* Upper Subtle Distinction Bar */}
      <div className="border-b border-[#263A31]/30 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.25em] text-[#A68A55] font-medium">
              Private Client Advisory Desk
            </p>
            <p className="text-sm text-[#EAE5DC]/80 font-light max-w-xl">
              Discreet acquisitions, museum-standard condition assessments, and international provenance stewardship for discerning private collectors.
            </p>
          </div>
          <MagneticButton className="w-full md:w-auto">
            <button
              onClick={() => openInquiryModal()}
              className="darbaar-gold-sweep w-full md:w-auto inline-flex items-center justify-center space-x-2 text-xs uppercase tracking-[0.22em] text-[#111111] bg-[#C4AC79] hover:bg-[#A68A55] px-6 py-3 font-medium transition-colors duration-500"
            >
              <span>Initiate Confidential Inquiry</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </MagneticButton>
        </div>
      </div>

      {/* Main Footer Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-8">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-2 space-y-5">
            <Link href="/" data-footer-crest="" className="inline-flex items-center space-x-3 sm:space-x-3.5 group">
              <div className="relative p-0.5 rounded-sm bg-gradient-to-br from-[#C4AC79]/40 to-transparent flex-shrink-0">
                <DarbaarCrest className="w-10 h-10 sm:w-12 sm:h-12 shadow-md group-hover:scale-105 transition-transform" />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-serif tracking-[0.2em] sm:tracking-[0.25em] text-white font-normal uppercase leading-tight block">
                  DARBAAR
                </span>
                <p className="text-[9px] sm:text-[10px] tracking-[0.24em] sm:tracking-[0.35em] text-[#A68A55] uppercase mt-0.5">
                  Where Heritage Meets Rarity
                </p>
              </div>
            </Link>
            <p className="text-xs text-[#EAE5DC]/70 leading-relaxed font-light max-w-sm">
              Inspired by the grandeur of India&apos;s historic royal courts and the refined discretion of international auction houses. Curating exceptional fine art, rare horology, and heirloom assets across generations.
            </p>
            <div className="pt-2 flex items-center space-x-2 text-[11px] text-[#A68A55]">
              <ShieldCheck className="w-4 h-4 text-[#C4AC79]" />
              <span>Independent Expert Condition & Provenance Coordination</span>
            </div>
          </div>

          {/* Curated Categories */}
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A68A55] font-medium">
              Curated Fields
            </p>
            <ul className="space-y-2.5 text-xs text-[#EAE5DC]/80 font-light">
              <li data-footer-link="">
                <Link href="/fine-art" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Fine Art & Miniatures
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/timepieces" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Rare Timepieces
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/collectibles" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Antique Collectibles
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/private-sales" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Private Treaty Sales
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/sell" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Consign With DARBAAR
                </Link>
              </li>
            </ul>
          </div>

          {/* Advisory & Services */}
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A68A55] font-medium">
              Advisory & Research
            </p>
            <ul className="space-y-2.5 text-xs text-[#EAE5DC]/80 font-light">
              <li data-footer-link="">
                <Link href="/advisory" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Acquisition Advisory
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/provenance" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Provenance & Authentication
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/advisory#collection" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Collection Management
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/advisory#valuations" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Valuation Coordination
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/dashboard" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Client Vault Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* House & Governance */}
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A68A55] font-medium">
              House & Governance
            </p>
            <ul className="space-y-2.5 text-xs text-[#EAE5DC]/80 font-light">
              <li data-footer-link="">
                <Link href="/about" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  About DARBAAR
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/contact" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Private Appointments
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/privacy" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Privacy & Discretion Policy
                </Link>
              </li>
              <li data-footer-link="">
                <Link href="/terms" className="darbaar-gold-sweep inline-block py-0.5 hover:text-white transition-colors">
                  Terms of Private Treaty
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Global Appointment Salons & Compliance Disclosure */}
        <div className="mt-12 sm:mt-16 pt-8 border-t border-white/10 text-[11px] text-[#EAE5DC]/60 space-y-4 leading-relaxed font-light">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#C4AC79]">
              <Globe className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="uppercase tracking-widest text-[10px]">International Operations:</span>
              <span className="text-white/80">London • Geneva • New York • Singapore • Mumbai • Dubai</span>
            </div>
            <div className="flex items-center space-x-4 text-[11px]">
              <a href="mailto:darbaar3001@gmail.com" className="hover:text-white flex items-center gap-1.5 font-medium">
                <Mail className="w-3.5 h-3.5 text-[#C4AC79] flex-shrink-0" /> darbaar3001@gmail.com
              </a>
            </div>
          </div>

          {/* Essential Legal Transparency Notice (as mandated) */}
          <div className="bg-[#1B2A23]/50 p-4 rounded border border-[#263A31] text-[10px] text-[#EAE5DC]/70">
            <p>
              <strong className="text-[#C4AC79]">Regulatory & Demonstration Notice:</strong> DARBAAR operates as a specialized luxury advisory and private treaty intermediary. DARBAAR does not provide banking, escrow, deposit-taking, or custodial financial services. All asset records marked with demonstration markers are curated illustrative catalogue entries for technical and presentation demonstration. Regional salon mentions represent planned client appointment corridors and advisory liaisons. Independent inspection reports and authentication dossiers are coordinated through accredited external specialists and laboratories.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 text-[10px] text-[#EAE5DC]/50 text-center sm:text-left">
            <p>© {new Date().getFullYear()} DARBAAR Global Luxury Holdings Ltd. All rights reserved.</p>
            <p className="tracking-widest uppercase">London • Geneva • New York • Singapore</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

