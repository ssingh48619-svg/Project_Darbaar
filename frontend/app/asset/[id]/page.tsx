"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  ChevronLeft,
  Calendar,
  MapPin,
  Eye,
  Lock,
  ZoomIn,
  Award,
  Bookmark,
  MessageSquare,
  Info,
  AlertCircle,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { darbaarApi } from "@/lib/api";
import { normalizeAssetRecord } from "@/lib/assetMapper";
import { CuratedAsset } from "@/lib/types";
import { LuxuryImage } from "@/components/LuxuryImage";
import { ArchivalDossierModal } from "@/components/ArchivalDossierModal";
import { ApertureReveal } from "@/components/motion";
import { resolveVerificationDisplay, ESCROW_SETTLEMENT_DISCLOSURE } from "@/lib/disclosures";

export default function AssetDetailPage() {
  const params = useParams();
  const slugOrId = String(params?.id || "");
  const {
    formatRange,
    openSpecimenModal,
    openInquiryModal,
    savedAssetIds,
    toggleSavedAsset,
  } = useDarbaar();

  const [asset, setAsset] = useState<CuratedAsset | null>(null);
  const [relatedAssets, setRelatedAssets] = useState<CuratedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [collectionNotice, setCollectionNotice] = useState<{
    type: "info" | "error";
    text: string;
    requiresAuth?: boolean;
  } | null>(null);

  const loadAssetDetails = useCallback(async () => {
    if (!slugOrId) return;
    try {
      setLoading(true);
      setNotFoundError(false);
      setFetchError("");
      setActiveImageIndex(0);

      const res = await darbaarApi.assets.getById(slugOrId);
      if (!res?.success || !res.asset) {
        setNotFoundError(true);
        setAsset(null);
        return;
      }

      const normalized = normalizeAssetRecord(res.asset);
      setAsset(normalized);

      // Load related assets cleanly from backend endpoint
      darbaarApi.assets
        .getRelated(slugOrId)
        .then((relRes) => {
          if (relRes?.success && Array.isArray(relRes.relatedAssets)) {
            setRelatedAssets(relRes.relatedAssets.map(normalizeAssetRecord));
          } else {
            setRelatedAssets([]);
          }
        })
        .catch(() => setRelatedAssets([]));
    } catch (err: any) {
      if (err?.status === 404 || err?.status === 400) {
        setNotFoundError(true);
      } else {
        setFetchError(err?.message || "Unable to load asset details at this time.");
      }
      setAsset(null);
    } finally {
      setLoading(false);
    }
  }, [slugOrId]);

  useEffect(() => {
    loadAssetDetails();
  }, [loadAssetDetails]);

  if (loading) {
    return (
      <div className="darbaar-container py-16 space-y-8" aria-busy="true">
        <div className="h-6 bg-[#EAE5DC] w-48 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 h-[420px] bg-[#F7F5F0] border border-[#E5E5EA] animate-pulse" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 bg-[#EAE5DC] w-3/4 animate-pulse" />
            <div className="h-24 bg-[#F7F5F0] border border-[#E5E5EA] animate-pulse" />
            <div className="h-40 bg-[#F7F5F0] border border-[#E5E5EA] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="darbaar-container py-24 max-w-2xl text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-red-700 mx-auto" />
        <h1 className="text-2xl font-serif text-[#111111]">Unable to Load Asset Record</h1>
        <p className="text-xs text-[#686868]">{fetchError}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={loadAssetDetails}
            className="min-h-[44px] px-6 py-2.5 text-xs uppercase tracking-wider text-white bg-[#263A31]"
          >
            Retry
          </button>
          <Link
            href="/marketplace"
            className="min-h-[44px] inline-flex items-center px-6 py-2.5 text-xs uppercase tracking-wider text-[#263A31] border border-[#E5E5EA]"
          >
            Back to Catalogue
          </Link>
        </div>
      </div>
    );
  }

  if (notFoundError || !asset) {
    return (
      <div className="py-24 darbaar-container max-w-2xl text-center space-y-4">
        <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
          404 • Catalogue Entry Not Found
        </span>
        <h1 className="text-3xl font-serif text-[#111111]">This Entry Was Not Found</h1>
        <p className="text-xs text-[#686868] leading-relaxed">
          The requested reference may have been removed, is not publicly listed, or does not exist in the DARBAAR catalogue.
        </p>
        <div className="pt-2">
          <Link
            href="/marketplace"
            className="min-h-[44px] inline-flex items-center px-6 py-2.5 text-xs uppercase tracking-wider text-white bg-[#263A31] hover:bg-[#1B2A23]"
          >
            Return to DARBAAR Catalogue
          </Link>
        </div>
      </div>
    );
  }

  const verification = resolveVerificationDisplay(asset);
  const currentImage = asset.galleryImages[activeImageIndex] || asset.image;
  const isSaved = savedAssetIds.includes(asset.id);

  const handleSaveCollection = async () => {
    const result = await toggleSavedAsset(asset);
    setCollectionNotice({
      type: result.ok ? "info" : "error",
      text: result.message,
      requiresAuth: result.requiresAuth,
    });
  };

  return (
    <div className="w-full bg-white min-h-screen">
      {/* Back Breadcrumb Bar */}
      <div className="border-b border-[#E5E5EA] bg-[#F7F5F0] py-3.5 sm:py-4">
        <div className="darbaar-container flex flex-wrap items-center justify-between gap-2 text-xs">
          <Link
            href="/marketplace"
            className="min-h-[40px] inline-flex items-center space-x-1.5 text-[#686868] hover:text-[#111111] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="uppercase tracking-wider">Back to Catalogue</span>
          </Link>
          <div className="flex items-center space-x-2 text-[10px] uppercase tracking-wider text-[#A68A55]">
            <span>{asset.categoryLabel}</span>
            <span>•</span>
            <span className="font-mono text-[#686868]">{asset.referenceNumber}</span>
          </div>
        </div>
      </div>

      {/* Prominent Demonstration Banner when applicable */}
      {asset.isDemonstration && (
        <div className="bg-[#111111] text-[#F7F5F0] border-b border-[#C4AC79]/40">
          <div className="darbaar-container py-3 flex items-center space-x-2.5 text-xs">
            <Info className="w-4 h-4 text-[#C4AC79] flex-shrink-0" />
            <span>
              <strong className="text-[#C4AC79] uppercase tracking-wider mr-1.5">
                Demonstration Asset:
              </strong>
              Illustrative entry demonstrating documentation structure. This record is not client-owned stock and is <strong>not available for purchase</strong>.
            </span>
          </div>
        </div>
      )}

      {/* Main Asset Detail Layout */}
      <div className="darbaar-container py-8 sm:py-12 lg:py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-start">
          {/* Left Column: Visual Gallery & Descriptions */}
          <div className="lg:col-span-7 space-y-5">
            <ApertureReveal>
              <div
                data-cursor="inspect"
                className="relative w-full h-[300px] sm:h-[440px] lg:h-[540px] bg-[#1B2A23] border border-[#E5E5EA] overflow-hidden group cursor-crosshair"
                onClick={() => setIsZoomed(!isZoomed)}
              >
                <LuxuryImage
                  src={currentImage}
                  alt={`${asset.title} — ${asset.makerOrArtist} | DARBAAR`}
                  fallbackTitle={asset.title}
                  categoryLabel={asset.categoryLabel}
                  fill
                  priority
                  className={`object-cover object-center transition-all duration-300 ${
                    isZoomed ? "scale-150" : "group-hover:scale-105"
                  }`}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />

                <div className="absolute top-4 left-4 bg-black/80 text-white text-[10px] uppercase tracking-wider px-2.5 py-1 backdrop-blur-xs">
                  {asset.isDemonstration ? "Demonstration Asset — Not For Sale" : "Private Advisory Listing"}
                </div>

                <div className="absolute bottom-4 right-4 bg-black/60 text-white text-[10px] px-3 py-1.5 rounded flex items-center space-x-1 pointer-events-none">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{isZoomed ? "Click to reset" : "Click to magnify"}</span>
                </div>
              </div>
            </ApertureReveal>

            {/* Thumbnail Strip */}
            {asset.galleryImages.length > 1 && (
              <div className="flex items-center space-x-3 overflow-x-auto pb-2">
                {asset.galleryImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`View gallery image ${i + 1}`}
                    onClick={() => setActiveImageIndex(i)}
                    className={`relative w-20 h-20 flex-shrink-0 border-2 overflow-hidden transition-all ${
                      activeImageIndex === i
                        ? "border-[#A68A55] opacity-100"
                        : "border-[#E5E5EA] opacity-60 hover:opacity-100"
                    }`}
                  >
                    <LuxuryImage
                      src={img}
                      alt={`${asset.title} view ${i + 1}`}
                      fallbackTitle={`View ${i + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Summary & Historical Context */}
            <div className="pt-6 border-t border-[#E5E5EA] space-y-4">
              {asset.summary && (
                <div className="space-y-1.5">
                  <h2 className="text-xs uppercase tracking-[0.2em] text-[#A68A55] font-semibold">
                    Catalogue Overview
                  </h2>
                  <p className="text-xs sm:text-sm text-[#111111] leading-relaxed font-light">
                    {asset.summary}
                  </p>
                </div>
              )}

              {asset.historicalContext && (
                <div className="space-y-1.5">
                  <h2 className="text-xs uppercase tracking-[0.2em] text-[#A68A55] font-semibold">
                    Historical Context
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5A5A5A] leading-relaxed font-light">
                    {asset.historicalContext}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Specifications, Verification & Advisory Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 border-b border-[#E5E5EA] pb-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-[0.22em] text-[#A68A55] font-semibold">
                  {asset.makerOrArtist}
                </span>
                <span className="text-xs font-serif text-[#686868]">{asset.year}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal leading-snug">
                {asset.title}
              </h1>

              <div className="pt-1 flex items-start space-x-2 text-[11px] text-[#263A31]">
                {verification.isVerified && (
                  <ShieldCheck className="w-4 h-4 text-[#A68A55] flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-semibold block">{verification.label}</span>
                  <span className="text-[#686868] font-light">{verification.detail}</span>
                </div>
              </div>
            </div>

            {/* Indicative Valuation Block */}
            <div className="p-5 bg-[#F7F5F0] border border-[#E5E5EA] space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#686868]">
                {asset.isDemonstration
                  ? "Illustrative Market Range (Demonstration Only):"
                  : "Indicative Valuation:"}
              </span>
              <p className="text-2xl font-serif text-[#263A31] font-semibold">
                {asset.valuationMaxUSD > 0
                  ? formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)
                  : "Upon Private Enquiry"}
              </p>
              <p className="text-[10px] text-[#686868] font-light">
                Indicative estimates are non-binding orientation figures, not firm offers.
              </p>
            </div>

            {/* Technical & Condition Ledger */}
            <div className="space-y-3 text-xs border-b border-[#E5E5EA] pb-6">
              <h2 className="text-[11px] uppercase tracking-wider text-[#111111] font-semibold">
                Specifications, Condition &amp; Provenance
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-4 pt-1">
                <div>
                  <span className="text-[10px] text-[#686868] block">Reference Number</span>
                  <span className="font-mono text-[#111111] break-all">{asset.referenceNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#686868] block">Category</span>
                  <span className="text-[#111111]">{asset.categoryLabel}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[10px] text-[#686868] block">Dimensions / Specifications</span>
                  <span className="text-[#111111]">
                    {asset.dimensionsOrSpecs || "Not yet established"}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[10px] text-[#686868] block">Condition Notes</span>
                  <span className="text-[#111111]">
                    {asset.conditionSummary || "Condition pending specialist review"}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[10px] text-[#686868] block">Provenance Notes</span>
                  <span className="text-[#111111]">
                    {asset.provenanceSummary || "Verification status: Not yet established."}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#686868] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#A68A55]" /> Inspection Facility
                  </span>
                  <span className="text-[#111111]">
                    {asset.specimenDetails?.conditionScorecard?.inspectionLocation || "Not yet established"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#686868] flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#A68A55]" /> Inspection Date
                  </span>
                  <span className="text-[#111111]">
                    {asset.specimenDetails?.inspectionDate || "Pending"}
                  </span>
                </div>
              </div>
            </div>

            {collectionNotice && (
              <div
                role="status"
                className={`p-3 border text-xs flex flex-wrap items-center justify-between gap-2 ${
                  collectionNotice.type === "error"
                    ? "bg-red-50 border-red-200 text-red-800"
                    : "bg-[#F7F5F0] border-[#A68A55]/50 text-[#111111]"
                }`}
              >
                <span>{collectionNotice.text}</span>
                {collectionNotice.requiresAuth && (
                  <Link href="/login" className="font-semibold underline text-[#263A31]">
                    Sign In
                  </Link>
                )}
              </div>
            )}

            {/* Advisory Actions (NO Purchase / Checkout Flow) */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => openInquiryModal(asset)}
                className="w-full min-h-[46px] inline-flex items-center justify-center space-x-2 py-3.5 px-5 text-xs uppercase tracking-[0.18em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors shadow-sm"
              >
                <Lock className="w-3.5 h-3.5 text-[#C4AC79] flex-shrink-0" />
                <span>
                  {asset.isDemonstration
                    ? "Enquire About Sourcing Similar Pieces"
                    : "Arrange Inspection Enquiry"}
                </span>
              </button>

              <Link
                href="/contact"
                className="w-full min-h-[44px] inline-flex items-center justify-center space-x-2 py-3 px-5 text-xs uppercase tracking-[0.16em] font-medium text-[#111111] bg-[#F7F5F0] hover:bg-[#EAE5DC] border border-[#E5E5EA] transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#A68A55] flex-shrink-0" />
                <span>Contact an Advisor</span>
              </Link>

              <button
                type="button"
                onClick={() => openSpecimenModal(asset)}
                className="w-full min-h-[44px] inline-flex items-center justify-center space-x-2 py-3 px-5 text-xs uppercase tracking-[0.16em] font-medium text-[#111111] bg-white hover:bg-[#F7F5F0] border border-[#E5E5EA] transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-[#A68A55] flex-shrink-0" />
                <span>Request Additional Information</span>
              </button>

              <button
                type="button"
                onClick={() => setDossierModalOpen(true)}
                className="w-full min-h-[44px] inline-flex items-center justify-center space-x-2 py-3 px-5 text-xs uppercase tracking-[0.16em] font-medium text-[#263A31] hover:bg-[#F7F5F0] border border-[#A68A55]/50 transition-colors"
              >
                <Award className="w-4 h-4 text-[#A68A55] flex-shrink-0" />
                <span>Print Documentation Summary (PDF)</span>
              </button>

              {!asset.isDemonstration ? (
                <button
                  type="button"
                  onClick={handleSaveCollection}
                  className={`w-full min-h-[44px] inline-flex items-center justify-center space-x-2 py-3 px-5 text-xs uppercase tracking-[0.16em] font-medium border transition-colors ${
                    isSaved
                      ? "bg-[#263A31] text-[#C4AC79] border-[#263A31]"
                      : "bg-white text-[#263A31] border-[#E5E5EA] hover:border-[#A68A55]"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={isSaved ? "currentColor" : "none"} />
                  <span>{isSaved ? "Saved in Your Collection" : "Save to Collection"}</span>
                </button>
              ) : (
                <p className="text-[10px] text-[#686868] text-center pt-1">
                  Collection bookmarking is disabled for illustrative demonstration entries.
                </p>
              )}
            </div>

            {/* Verification & Standardized Settlement Disclosure */}
            <div className="p-4 bg-[#F7F5F0]/70 border border-[#E5E5EA] text-[10px] text-[#686868] space-y-1.5 leading-relaxed">
              <span className="font-semibold text-[#111111] block">
                Verification &amp; Settlement Disclosure
              </span>
              <p>
                External specialist / inspector: {asset.specimenDetails?.independentInspector || "Not yet assigned"}.{" "}
                {verification.detail}
              </p>
              <p>{ESCROW_SETTLEMENT_DISCLOSURE}</p>
            </div>
          </div>
        </div>

        {/* Related Assets Section */}
        <section aria-labelledby="related-assets-heading" className="border-t border-[#E5E5EA] pt-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68A55] font-semibold block">
                Further Exploration
              </span>
              <h2 id="related-assets-heading" className="text-2xl font-serif text-[#111111] font-normal">
                Related Catalogue Entries
              </h2>
            </div>
            <Link
              href="/marketplace"
              className="text-xs uppercase tracking-wider text-[#263A31] hover:underline font-medium"
            >
              View Full Catalogue →
            </Link>
          </div>

          {relatedAssets.length === 0 ? (
            <div className="p-8 bg-[#F7F5F0] border border-[#E5E5EA] text-center space-y-2 text-xs text-[#686868]">
              <p className="font-serif text-base text-[#111111]">No Related Works Currently Listed</p>
              <p>
                Additional pieces in {asset.categoryLabel} will appear here as they enter the catalogue.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedAssets.map((rel) => {
                const relVer = resolveVerificationDisplay(rel);
                return (
                  <Link
                    key={rel.id || rel.slug}
                    href={`/asset/${rel.slug || rel.id}`}
                    className="bg-white border border-[#E5E5EA] hover:border-[#A68A55] transition-colors flex flex-col justify-between group"
                  >
                    <div className="relative h-52 w-full bg-[#1B2A23] overflow-hidden">
                      <LuxuryImage
                        src={rel.image}
                        alt={`${rel.title} — ${rel.makerOrArtist} | DARBAAR`}
                        fallbackTitle={rel.title}
                        categoryLabel={rel.categoryLabel}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <span className="absolute top-3 left-3 bg-black/80 text-white text-[9px] uppercase tracking-wider px-2 py-0.5">
                        {rel.isDemonstration ? "Demonstration Asset" : "Advisory Listing"}
                      </span>
                    </div>
                    <div className="p-4 space-y-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-[#A68A55] block">
                        {rel.makerOrArtist}
                      </span>
                      <h3 className="text-base font-serif text-[#111111] group-hover:underline leading-snug">
                        {rel.title}
                      </h3>
                      <p className="text-[11px] text-[#686868]">{relVer.label}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ArchivalDossierModal
        asset={asset}
        isOpen={dossierModalOpen}
        onClose={() => setDossierModalOpen(false)}
      />
    </div>
  );
}
