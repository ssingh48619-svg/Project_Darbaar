"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  SlidersHorizontal,
  Grid,
  List,
  ShieldCheck,
  Eye,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { CURATED_ASSETS } from "@/lib/data";
import { LuxuryImage } from "@/components/LuxuryImage";
import { AssetCategory } from "@/lib/types";
import { ApertureReveal, MagneticButton, Parallax, SplitLines } from "@/components/motion";

export default function MarketplacePage() {
  const { assets, formatRange, formatAmount, openSpecimenModal, openInquiryModal } = useDarbaar();

  const activeCatalog = assets;

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [provenanceFilter, setProvenanceFilter] = useState<string>("all");
  const [makerFilter, setMakerFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "valuation-desc" | "valuation-asc" | "year-asc" | "year-desc" | "score-desc"
  >("valuation-desc");
  const [viewMode, setViewMode] = useState<"grid" | "ledger">("grid");

  // Unique makers list
  const uniqueMakers = useMemo(() => {
    const set = new Set<string>();
    activeCatalog.forEach((a) => set.add(a.makerOrArtist));
    return Array.from(set).sort();
  }, [activeCatalog]);

  // Filtered and Sorted Assets
  const filteredAssets = useMemo(() => {
    let result = activeCatalog.filter((asset) => {
      // Category Match
      if (categoryFilter !== "all" && asset.category !== categoryFilter) {
        return false;
      }
      // Provenance Status Match
      if (provenanceFilter !== "all" && asset.provenanceStatus !== provenanceFilter) {
        return false;
      }
      // Maker / Artist Match
      if (makerFilter !== "all" && asset.makerOrArtist !== makerFilter) {
        return false;
      }
      // Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          asset.title.toLowerCase().includes(q) ||
          asset.makerOrArtist.toLowerCase().includes(q) ||
          asset.referenceNumber.toLowerCase().includes(q) ||
          asset.dimensionsOrSpecs.toLowerCase().includes(q) ||
          asset.provenanceSummary.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === "valuation-desc") {
        return b.valuationMaxUSD - a.valuationMaxUSD;
      }
      if (sortBy === "valuation-asc") {
        return a.valuationMinUSD - b.valuationMinUSD;
      }
      if (sortBy === "year-asc") {
        const yA = parseInt(String(a.year).replace(/\D/g, "")) || 0;
        const yB = parseInt(String(b.year).replace(/\D/g, "")) || 0;
        return yA - yB;
      }
      if (sortBy === "year-desc") {
        const yA = parseInt(String(a.year).replace(/\D/g, "")) || 0;
        const yB = parseInt(String(b.year).replace(/\D/g, "")) || 0;
        return yB - yA;
      }
      if (sortBy === "score-desc") {
        return (
          b.specimenDetails.conditionScorecard.preservationScore -
          a.specimenDetails.conditionScorecard.preservationScore
        );
      }
      return 0;
    });

    return result;
  }, [activeCatalog, categoryFilter, provenanceFilter, makerFilter, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setProvenanceFilter("all");
    setMakerFilter("all");
    setSortBy("valuation-desc");
  };

  const hasActiveFilters =
    searchQuery ||
    categoryFilter !== "all" ||
    provenanceFilter !== "all" ||
    makerFilter !== "all" ||
    sortBy !== "valuation-desc";

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen">
      {/* Editorial Header */}
      <section className="bg-[#263A31] text-white py-12 sm:py-20 border-b border-[#1B2A23]">
        <div className="darbaar-container space-y-3">
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-[#C4AC79] font-semibold">
            <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Curated Global Catalogue</span>
          </div>
          <SplitLines
            as="h1"
            triggerOnScroll={false}
            lines={[{ text: "The Complete DARBAAR Collection" }]}
            className="text-[clamp(1.85rem,4vw,3.15rem)] font-serif font-normal leading-tight darbaar-balance"
          />
          {activeCatalog.length > 0 && (
            <p className="text-xs sm:text-sm text-[#EAE5DC]/80 font-light max-w-2xl leading-relaxed">
              Every object below has been documented with archival provenance, independent physical condition scorecards, and expert dossier corroboration.
            </p>
          )}
        </div>
      </section>

      {/* Main Filter & Catalogue Container */}
      <section className="darbaar-container py-8 sm:py-12 space-y-6 sm:space-y-8">
        {activeCatalog.length === 0 ? (
          <div className="py-14 sm:py-20 text-center space-y-6 bg-[#F7F5F0] border border-[#E5E5EA] p-6 sm:p-12 max-w-3xl mx-auto">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] darbaar-balance">
                The catalogue is being prepared
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5A5A] max-w-xl mx-auto font-light leading-relaxed">
                Objects enter the public registry only after independent condition reporting and provenance documentation are finalized.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <MagneticButton>
                <Link
                  href="/contact"
                  className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                >
                  <span className="darbaar-text-roll" data-roll="Tell us what you're looking for">
                    <span>Tell us what you&apos;re looking for</span>
                  </span>
                </Link>
              </MagneticButton>
              <MagneticButton>
                <Link
                  href="/sell"
                  className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium text-[#263A31] bg-white border border-[#263A31] hover:bg-[#EAE5DC] transition-colors"
                >
                  <span className="darbaar-text-roll" data-roll="Consign a piece">
                    <span>Consign a piece</span>
                  </span>
                </Link>
              </MagneticButton>
            </div>
          </div>
        ) : (
        <>
        {/* Filter Bar Controls */}
        <div className="bg-[#F7F5F0] border border-[#E5E5EA] p-4 sm:p-5 space-y-4 rounded-xs shadow-xs">
          {/* Top Search Input & View Toggles */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center border border-[#E5E5EA] bg-white px-3 min-h-[44px] gap-2.5 w-full sm:max-w-md focus-within:border-[#A68A55] rounded-xs shadow-2xs">
              <Search className="w-4 h-4 text-[#A68A55] flex-shrink-0" />
              <input
                type="search"
                aria-label="Search collection"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by maison, artist, reference number, or provenance..."
                className="w-full min-h-[42px] bg-transparent text-base sm:text-xs text-[#111111] focus:outline-none placeholder:text-[#686868]/60 border-0 p-0 m-0"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end space-x-3 w-full sm:w-auto">
              {/* Sort By Dropdown */}
              <div className="flex items-center space-x-1.5 text-xs text-[#111111] min-w-0 flex-1 sm:flex-initial">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#A68A55] flex-shrink-0" />
                <label htmlFor="marketplace-sort" className="text-[10px] uppercase tracking-wider text-[#686868] hidden md:inline">Sort:</label>
                <select
                  id="marketplace-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full sm:w-auto min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55] min-w-0"
                >
                  <option value="valuation-desc">Valuation: Highest First</option>
                  <option value="valuation-asc">Valuation: Lowest First</option>
                  <option value="year-asc">Period: Earliest First</option>
                  <option value="year-desc">Period: Latest First</option>
                  <option value="score-desc">Preservation Score: Highest</option>
                </select>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center border border-[#E5E5EA] bg-white p-0.5 rounded-xs flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid View"
                  aria-pressed={viewMode === "grid"}
                  className={`min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors ${
                    viewMode === "grid" ? "bg-[#263A31] text-white" : "text-[#686868] hover:text-[#111111]"
                  }`}
                  title="Grid View"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("ledger")}
                  aria-label="Archival Ledger View"
                  aria-pressed={viewMode === "ledger"}
                  className={`min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors ${
                    viewMode === "ledger" ? "bg-[#263A31] text-white" : "text-[#686868] hover:text-[#111111]"
                  }`}
                  title="Archival Ledger View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Sub Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#E5E5EA]">
            {/* Category Select */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-category" className="text-[10px] uppercase tracking-wider text-[#686868] block">Field</label>
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                <option value="all">All Departments ({assets.length})</option>
                <option value="fine-art">Fine Art & Miniatures</option>
                <option value="timepieces">Rare Timepieces</option>
                <option value="collectibles">Heritage Collectibles</option>
              </select>
            </div>

            {/* Maker / Maison Select */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-maker" className="text-[10px] uppercase tracking-wider text-[#686868] block">Maison / Atelier</label>
              <select
                id="filter-maker"
                value={makerFilter}
                onChange={(e) => setMakerFilter(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                <option value="all">All Maisons & Ateliers</option>
                {uniqueMakers.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Provenance Tier Select */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-provenance" className="text-[10px] uppercase tracking-wider text-[#686868] block">Provenance Tier</label>
              <select
                id="filter-provenance"
                value={provenanceFilter}
                onChange={(e) => setProvenanceFilter(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                <option value="all">All Provenance Statuses</option>
                <option value="Palace Heritage">Palace Heritage (Royal)</option>
                <option value="Archival Verified">Archival Verified</option>
                <option value="Private Estate">Private Estate</option>
                <option value="Documented">Documented Lineage</option>
              </select>
            </div>

            {/* Reset Filters Action */}
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!hasActiveFilters}
                className="w-full min-h-[44px] py-2 px-3 text-xs uppercase tracking-wider font-medium text-[#263A31] border border-[#E5E5EA] bg-white hover:bg-[#EAE5DC] transition-colors disabled:opacity-40 flex items-center justify-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#A68A55]" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results Metadata Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-[#686868] border-b border-[#E5E5EA] pb-3">
          <span>
            Displaying <strong className="text-[#111111]">{filteredAssets.length}</strong> authenticated specimens
          </span>
          <span className="text-[10px] tracking-wider uppercase text-[#A68A55]">
            Dynamic Multi-Currency Valuation Active
          </span>
        </div>

        {/* Assets Display: Grid View vs. Archival Ledger Table */}
        {filteredAssets.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-[#F7F5F0] border border-[#E5E5EA] p-8">
            <h2 className="text-xl font-serif text-[#111111]">
              No Matching Curated Specimens Located
            </h2>
            <p className="text-xs text-[#686868] max-w-md mx-auto">
              Our private advisory desk maintains off-market mandates with royal estates and private trusts. Submit a sourcing request to acquire specific references.
            </p>
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="min-h-[44px] px-6 py-2.5 text-xs uppercase tracking-wider text-white bg-[#263A31]"
            >
              Submit Private Acquisition Mandate
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:items-start">
            {filteredAssets.map((asset, idx) => (
              <Parallax
                key={asset.id}
                fromYPercent={idx % 3 === 1 ? -5 : 5}
                toYPercent={idx % 3 === 1 ? 5 : -5}
                scrub={1.2}
                className={idx % 3 === 1 ? "lg:mt-8" : ""}
              >
                <div className="bg-white border border-[#E5E5EA] flex flex-col justify-between group hover:border-[#A68A55] transition-all duration-300 shadow-xs hover:shadow-md">
                  {/* Image Frame */}
                  <ApertureReveal delay={(idx % 3) * 0.08}>
                    <div
                      data-cursor="inspect"
                      className="relative h-60 sm:h-72 lg:h-80 w-full bg-[#1B2A23] overflow-hidden"
                    >
                  <LuxuryImage
                    src={asset.image}
                    alt={asset.title}
                    fallbackTitle={asset.title}
                    categoryLabel={asset.categoryLabel}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />

                  {asset.isDemonstration && (
                    <div className="absolute top-3 left-3 max-w-[44%] truncate bg-black/75 text-[#F7F5F0] text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-xs backdrop-blur-xs">
                      Demonstration Listing
                    </div>
                  )}

                  <div className="absolute top-3 right-3 max-w-[48%] truncate bg-white/90 text-[#263A31] text-[9px] sm:text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-xs border border-[#E5E5EA] backdrop-blur-xs flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#A68A55] flex-shrink-0" />
                    <span className="truncate">{asset.provenanceStatus}</span>
                  </div>

                  {/* Scorecard Pill Badge */}
                  <div className="absolute bottom-3 left-3 bg-white/90 text-[#111111] text-[9px] font-medium uppercase tracking-wider px-2.5 py-1 rounded-xs border border-[#E5E5EA] backdrop-blur-xs flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    <span>Preservation: {asset.specimenDetails.conditionScorecard.preservationScore}/100</span>
                  </div>
                </div>
                </ApertureReveal>

                  {/* Editorial Information */}
                  <div className="p-5 sm:p-6 flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] uppercase tracking-widest text-[#A68A55] font-medium">
                      <span>{asset.makerOrArtist}</span>
                      <span>{asset.year}</span>
                    </div>

                    <Link href={`/asset/${asset.slug}`} className="block group-hover:underline">
                      <h3 className="text-lg font-serif text-[#111111] font-normal leading-snug">
                        {asset.title}
                      </h3>
                    </Link>

                    <p className="text-[11px] font-mono text-[#686868]">
                      {asset.referenceNumber} • {asset.dimensionsOrSpecs}
                    </p>

                    <p className="text-xs text-[#686868] line-clamp-2 font-light leading-relaxed">
                      {asset.summary}
                    </p>
                  </div>

                  {/* Valuation & Dual Actions */}
                  <div className="pt-4 border-t border-[#E5E5EA] space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-[#686868]">
                        Indicative Valuation:
                      </span>
                      <span className="text-sm font-serif font-semibold text-[#263A31]">
                        {formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openSpecimenModal(asset)}
                        className="w-full min-h-[44px] text-center py-2.5 px-2 text-[10px] uppercase tracking-[0.16em] font-medium text-[#111111] bg-[#F7F5F0] hover:bg-[#EAE5DC] border border-[#E5E5EA] transition-colors"
                      >
                        Inspect Specimen
                      </button>
                      <button
                        type="button"
                        onClick={() => openInquiryModal(asset)}
                        className="w-full min-h-[44px] text-center py-2.5 px-2 text-[10px] uppercase tracking-[0.16em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                      >
                        Enquire Privately
                      </button>
                    </div>
                  </div>
                </div>
                </div>
              </Parallax>
            ))}
          </div>
        ) : (
          /* Ledger Table View */
          <div className="bg-white border border-[#E5E5EA] overflow-hidden rounded-xs shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-[#F7F5F0] text-[#686868] uppercase text-[10px] tracking-wider border-b border-[#E5E5EA]">
                  <tr>
                    <th className="p-4">Reference</th>
                    <th className="p-4">Specimen Details</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Preservation Grade</th>
                    <th className="p-4">Indicative Valuation</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5EA]">
                  {filteredAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                      <td className="p-4 font-mono text-[#111111] whitespace-nowrap">
                        {asset.referenceNumber}
                      </td>
                      <td className="p-4">
                        <Link href={`/asset/${asset.slug}`} className="font-serif text-sm text-[#111111] font-medium hover:underline block">
                          {asset.title}
                        </Link>
                        <span className="text-[#686868] text-xs">
                          {asset.makerOrArtist} ({asset.year})
                        </span>
                      </td>
                      <td className="p-4 uppercase text-[10px] tracking-wider text-[#A68A55]">
                        {asset.categoryLabel}
                      </td>
                      <td className="p-4">
                        <span className="font-medium text-[#263A31] block">
                          {asset.specimenDetails.conditionScorecard.preservationScore}/100
                        </span>
                        <span className="text-[10px] text-[#686868]">
                          {asset.provenanceStatus}
                        </span>
                      </td>
                      <td className="p-4 font-serif font-semibold text-[#263A31] whitespace-nowrap">
                        {formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)}
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openSpecimenModal(asset)}
                          className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#111111] bg-[#F7F5F0] border border-[#E5E5EA] hover:bg-[#EAE5DC]"
                        >
                          Scorecard
                        </button>
                        <button
                          onClick={() => openInquiryModal(asset)}
                          className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-white bg-[#263A31] hover:bg-[#1B2A23]"
                        >
                          Enquire
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </>
        )}
      </section>
    </div>
  );
}

