import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { DarbaarCrest } from "@/components/DarbaarCrest";

export default function NotFound() {
  return (
    <div className="w-full min-h-[75vh] bg-[#263A31] text-[#F7F5F0] flex items-center justify-center px-4 sm:px-6 py-24 border-b border-[#1B2A23]">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <div className="flex justify-center">
          <DarbaarCrest className="w-14 h-14 shadow-lg" />
        </div>

        <span className="text-[10px] uppercase tracking-[0.3em] text-[#C4AC79] font-semibold block">
          Archive Reference 404
        </span>

        <h1 className="text-[clamp(2rem,4.5vw,3.5rem)] font-serif font-normal text-[#F7F5F0] leading-tight">
          This piece is not in the vault.
        </h1>

        <p className="text-xs sm:text-sm text-[#EAE5DC]/80 font-light leading-relaxed max-w-[52ch] mx-auto">
          The page or catalogue reference you requested has been moved, reserved under private treaty, or does not exist in our public registry.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="darbaar-gold-sweep w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center space-x-2 px-7 py-3 text-xs uppercase tracking-[0.2em] font-medium text-[#111111] bg-[#F7F5F0] hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#263A31]" />
            <span>Return to DARBAAR</span>
          </Link>

          <Link
            href="/contact"
            className="darbaar-gold-sweep w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center space-x-2 px-7 py-3 text-xs uppercase tracking-[0.2em] font-medium text-[#F7F5F0] border border-[#A68A55]/60 hover:border-[#C4AC79] transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-[#C4AC79]" />
            <span>Request Sourcing Mandate</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
