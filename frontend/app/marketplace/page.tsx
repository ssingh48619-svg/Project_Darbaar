"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Grid,
  List,
  ShieldCheck,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
  Bookmark,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Info,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { darbaarApi } from "@/lib/api";
import { normalizeAssetRecord } from "@/lib/assetMapper";
import { CuratedAsset } from "@/lib/types";
import { LuxuryImage } from "@/components/LuxuryImage";
import { ApertureReveal, MagneticButton, Parallax, SplitLines } from "@/components/motion";
import { resolveVerificationDisplay, ESCROW_SETTLEMENT_DISCLOSURE } from "@/lib/disclosures";

const PAGE_LIMIT = 9;

export default function MarketplacePage() {
  const {
    formatRange,
    openSpecimenModal,
    openInquiryModal,
    savedAssetIds,
    toggleSavedAsset,
  } = useDarbaar();

  // Server query states
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [listingTypeFilter, setListingTypeFilter] = useState<"all" | "genuine" | "demonstration">("all");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc" | "alpha">("newest");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "ledger">("grid");
  const [urlHydrated, setUrlHydrated] = useState(false);
  const firstSearchEffectRef = useRef(true);

  // Server result states
  const [items, setItems] = useState<CuratedAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [catalogueMeta, setCatalogueMeta] = useState<{
    genuineCount: number;
    demonstrationCount: number;
    demoModeActive: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [collectionNotice, setCollectionNotice] = useState<{
    type: "info" | "error";
    text: string;
    requiresAuth?: boolean;
  } | null>(null);

  // Hydrate all active filters, sort, and page from URL query parameters on load/refresh
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("search") || params.get("q") || "";
    const cat = params.get("category") || "all";
    const dept = params.get("department") || "all";
    const minP = params.get("minPrice") || "";
    const maxP = params.get("maxPrice") || "";
    const cond = params.get("condition") || "all";
    const ver = params.get("verificationStatus") || "all";
    const typeParam = params.get("listingType");
    const sortParam = params.get("sort");
    const pageParam = Number(params.get("page") || "1");

    if (q) {
      setSearchInput(q);
      setDebouncedSearch(q);
    }
    setCategoryFilter(cat);
    setDepartmentFilter(dept);
    setMinPrice(minP);
    setMaxPrice(maxP);
    setConditionFilter(cond);
    setVerificationFilter(ver);
    if (typeParam === "genuine" || typeParam === "demonstration" || typeParam === "all") {
      setListingTypeFilter(typeParam);
    }
    if (
      sortParam === "newest" ||
      sortParam === "price-asc" ||
      sortParam === "price-desc" ||
      sortParam === "alpha"
    ) {
      setSortBy(sortParam);
    }
    if (Number.isInteger(pageParam) && pageParam >= 1) {
      setPage(pageParam);
    }
    setUrlHydrated(true);
  }, []);

  // Sync active filters, sort, and page back to URL so browser refreshes preserve exact state
  useEffect(() => {
    if (!urlHydrated || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (departmentFilter !== "all") params.set("department", departmentFilter);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (conditionFilter !== "all") params.set("condition", conditionFilter);
    if (verificationFilter !== "all") params.set("verificationStatus", verificationFilter);
    if (listingTypeFilter !== "all") params.set("listingType", listingTypeFilter);
    if (sortBy !== "newest") params.set("sort", sortBy);
    if (page > 1) params.set("page", String(page));

    const queryStr = params.toString();
    const nextUrl = queryStr ? `${window.location.pathname}?${queryStr}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [
    urlHydrated,
    debouncedSearch,
    categoryFilter,
    departmentFilter,
    minPrice,
    maxPrice,
    conditionFilter,
    verificationFilter,
    listingTypeFilter,
    sortBy,
    page,
  ]);

  // Debounce search text without wiping initial hydrated page on mount
  useEffect(() => {
    if (!urlHydrated) return;
    if (firstSearchEffectRef.current) {
      firstSearchEffectRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, urlHydrated]);

  const fetchCatalogue = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const cleanMin = minPrice.trim();
      const cleanMax = maxPrice.trim();
      if (cleanMin && cleanMax && Number(cleanMax) < Number(cleanMin)) {
        setErrorMessage("Maximum valuation must be greater than or equal to minimum valuation.");
        setLoading(false);
        return;
      }

      const res = await darbaarApi.assets.list({
        search: debouncedSearch || undefined,
        category: categoryFilter !== "all" ? categoryFilter : undefined,
        department: departmentFilter !== "all" ? departmentFilter : undefined,
        minPrice: cleanMin || undefined,
        maxPrice: cleanMax || undefined,
        condition: conditionFilter !== "all" ? conditionFilter : undefined,
        verificationStatus: verificationFilter !== "all" ? verificationFilter : undefined,
        listingType: listingTypeFilter !== "all" ? listingTypeFilter : undefined,
        sort: sortBy,
        page,
        limit: PAGE_LIMIT,
      });

      if (!res.success) {
        throw new Error("Unable to load catalogue records.");
      }

      const normalized = Array.isArray(res.assets) ? res.assets.map(normalizeAssetRecord) : [];
      setItems(normalized);
      setTotal(res.total ?? normalized.length);
      setTotalPages(res.totalPages ?? (normalized.length > 0 ? 1 : 0));
      if (res.catalogueMeta) {
        setCatalogueMeta(res.catalogueMeta);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to reach the DARBAAR catalogue service.");
      setItems([]);
      setTotal(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    categoryFilter,
    departmentFilter,
    minPrice,
    maxPrice,
    conditionFilter,
    verificationFilter,
    listingTypeFilter,
    sortBy,
    page,
  ]);

  useEffect(() => {
    if (!urlHydrated) return;
    fetchCatalogue();
  }, [urlHydrated, fetchCatalogue]);

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setCategoryFilter("all");
    setDepartmentFilter("all");
    setMinPrice("");
    setMaxPrice("");
    setConditionFilter("all");
    setVerificationFilter("all");
    setListingTypeFilter("all");
    setSortBy("newest");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(searchInput) ||
    categoryFilter !== "all" ||
    departmentFilter !== "all" ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    conditionFilter !== "all" ||
    verificationFilter !== "all" ||
    listingTypeFilter !== "all" ||
    sortBy !== "newest";

  const handleSaveToggle = async (asset: CuratedAsset) => {
    const result = await toggleSavedAsset(asset);
    setCollectionNotice({
      type: result.ok ? "info" : "error",
      text: result.message,
      requiresAuth: result.requiresAuth,
    });
  };

  const startIndex = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const endIndex = Math.min(page * PAGE_LIMIT, total);

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen">
      {/* Editorial Header */}
      <section className="bg-[#263A31] text-white py-12 sm:py-20 border-b border-[#1B2A23]">
        <div className="darbaar-container space-y-3">
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-[#C4AC79] font-semibold">
            <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Curated Advisory Catalogue</span>
          </div>
          <SplitLines
            as="h1"
            triggerOnScroll={false}
            lines={[{ text: "The DARBAAR Catalogue" }]}
            className="text-[clamp(1.85rem,4vw,3.15rem)] font-serif font-normal leading-tight darbaar-balance"
          />
          <p className="text-xs sm:text-sm text-[#EAE5DC]/80 font-light max-w-2xl leading-relaxed">
            Browse available private listings and illustrative demonstration examples. Verification statuses reflect only recorded documentation—never default assumptions.
          </p>
        </div>
      </section>

      {/* Main Filter & Catalogue Container */}
      <section className="darbaar-container py-8 sm:py-12 space-y-6 sm:space-y-8">
        {/* Transparent Demonstration Banner when only Demonstration entries are active */}
        {catalogueMeta?.demoModeActive && (
          <div className="p-4 bg-[#F7F5F0] border-l-4 border-[#A68A55] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start space-x-2.5 text-[#5A5A5A]">
              <Info className="w-4 h-4 text-[#A68A55] flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold text-[#111111]">
                  Demonstration Catalogue Mode Active ({catalogueMeta.demonstrationCount} Illustrative Entries)
                </p>
                <p className="font-light leading-relaxed">
                  No genuine client listings are currently published. The works marked &ldquo;Demonstration Asset&rdquo; below are illustrative format examples and are <strong>not available for purchase</strong>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="min-h-[40px] px-4 py-2 text-[10px] uppercase tracking-wider font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] flex-shrink-0"
            >
              Submit Sourcing Enquiry
            </button>
          </div>
        )}

        {/* Collection Action Feedback */}
        {collectionNotice && (
          <div
            role="status"
            className={`p-3.5 border text-xs flex flex-wrap items-center justify-between gap-2 ${
              collectionNotice.type === "error"
                ? "bg-red-50 border-red-200 text-red-800"
                : "bg-[#F7F5F0] border-[#A68A55]/50 text-[#111111]"
            }`}
          >
            <span>{collectionNotice.text}</span>
            <div className="flex items-center space-x-3">
              {collectionNotice.requiresAuth && (
                <Link href="/login" className="font-semibold underline text-[#263A31]">
                  Sign In
                </Link>
              )}
              <button
                type="button"
                onClick={() => setCollectionNotice(null)}
                aria-label="Dismiss message"
                className="text-[#686868] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Filter Bar Controls */}
        <div className="bg-[#F7F5F0] border border-[#E5E5EA] p-4 sm:p-5 space-y-4 rounded-xs shadow-xs">
          {/* Top Search Input, Sort & View Toggles */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center border border-[#E5E5EA] bg-white px-3 min-h-[44px] gap-2.5 w-full lg:max-w-md focus-within:border-[#A68A55] rounded-xs shadow-2xs">
              <Search className="w-4 h-4 text-[#A68A55] flex-shrink-0" />
              <input
                type="search"
                aria-label="Search collection by title, maker, category, or provenance"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, maker, category, or provenance keywords..."
                className="w-full min-h-[42px] bg-transparent text-base sm:text-xs text-[#111111] focus:outline-none placeholder:text-[#686868]/60 border-0 p-0 m-0"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                    setPage(1);
                  }}
                  aria-label="Clear search query"
                  className="text-[#686868] hover:text-[#111111] p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 w-full lg:w-auto">
              {/* Sort By Dropdown */}
              <div className="flex items-center space-x-1.5 text-xs text-[#111111] min-w-0 flex-1 sm:flex-initial">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#A68A55] flex-shrink-0" />
                <label htmlFor="marketplace-sort" className="text-[10px] uppercase tracking-wider text-[#686868] hidden md:inline">
                  Sort:
                </label>
                <select
                  id="marketplace-sort"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as any);
                    setPage(1);
                  }}
                  className="w-full sm:w-auto min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                >
                  <option value="newest">Newest Additions</option>
                  <option value="price-asc">Valuation: Low to High</option>
                  <option value="price-desc">Valuation: High to Low</option>
                  <option value="alpha">Alphabetical (A–Z)</option>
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
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("ledger")}
                  aria-label="Catalogue List View"
                  aria-pressed={viewMode === "ledger"}
                  className={`min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors ${
                    viewMode === "ledger" ? "bg-[#263A31] text-white" : "text-[#686868] hover:text-[#111111]"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Detailed Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 pt-3 border-t border-[#E5E5EA]">
            {/* Category */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-category" className="text-[10px] uppercase tracking-wider text-[#686868] block">
                Category
              </label>
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                <option value="all">All Categories</option>
                <option value="fine-art">Fine Art &amp; Miniatures</option>
                <option value="timepieces">Rare Timepieces</option>
                <option value="collectibles">Heritage Collectibles</option>
                <option value="private-sales">Private Treaty</option>
              </select>
            </div>

            {/* Department */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-department" className="text-[10px] uppercase tracking-wider text-[#686868] block">
                Department
              </label>
              <select
                id="filter-department"
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                <option value="all">All Departments</option>
                <option value="Fine Art">Fine Art Desk</option>
                <option value="Timepieces">Horology Desk</option>
                <option value="Collectibles">Collectibles Desk</option>
              </select>
            </div>

            {/* Price Range (Min - Max USD) */}
            <div className="space-y-1 min-w-0">
              <label className="text-[10px] uppercase tracking-wider text-[#686868] block">
                Valuation (USD Min / Max)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-label="Minimum Valuation USD"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Min $"
                  className="w-full min-h-[44px] px-2 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                />
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-label="Maximum Valuation USD"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Max $"
                  className="w-full min-h-[44px] px-2 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                />
              </div>
            </div>

            {/* Condition Filter */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-condition" className="text-[10px] uppercase tracking-wider text-[#686868] block">
                Condition Notes
              </label>
              <select
                id="filter-condition"
                value={conditionFilter}
                onChange={(e) => {
                  setConditionFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                <option value="all">Any Condition</option>
                <option value="unpolished">Unpolished / Original Case</option>
                <option value="pigment">Mineral Pigment / Paper</option>
                <option value="enamel">Enamel &amp; Metalwork</option>
                <option value="illustrative">Illustrative Template</option>
              </select>
            </div>

            {/* Verification Status Filter */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-verification" className="text-[10px] uppercase tracking-wider text-[#686868] block">
                Verification Stage
              </label>
              <select
                id="filter-verification"
                value={verificationFilter}
                onChange={(e) => {
                  setVerificationFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                <option value="all">All Verification Stages</option>
                <option value="Not Yet Established">Not Yet Established</option>
                <option value="Seller Documentation">Seller Documentation</option>
                <option value="Preliminary Review">Preliminary Review</option>
                <option value="Third-Party Assessment">Third-Party Assessment</option>
                <option value="Independent Authentication">Independent Authentication</option>
                <option value="Verified Provenance">Verified Provenance</option>
                <option value="Pending Verification">Pending Verification</option>
              </select>
            </div>

            {/* Listing Type (Demo vs Genuine) + Reset */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="filter-listing-type" className="text-[10px] uppercase tracking-wider text-[#686868] block">
                Record Type
              </label>
              <div className="flex items-center gap-1.5">
                <select
                  id="filter-listing-type"
                  value={listingTypeFilter}
                  onChange={(e) => {
                    setListingTypeFilter(e.target.value as any);
                    setPage(1);
                  }}
                  className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-xs border border-[#E5E5EA] bg-white text-[#111111] focus:outline-none focus:border-[#A68A55]"
                >
                  <option value="all">All Entries</option>
                  <option value="demonstration">Demonstration Only</option>
                  <option value="genuine">Genuine Listings Only</option>
                </select>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={!hasActiveFilters}
                  title="Reset all filters"
                  aria-label="Reset all filters"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-[#E5E5EA] bg-white hover:bg-[#EAE5DC] text-[#263A31] disabled:opacity-40 flex-shrink-0"
                >
                  <RotateCcw className="w-4 h-4 text-[#A68A55]" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Metadata Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-[#686868] border-b border-[#E5E5EA] pb-3">
          <span>
            {loading
              ? "Updating catalogue..."
              : `Showing ${startIndex}–${endIndex} of ${total} matching ${total === 1 ? "entry" : "entries"}`}
          </span>
          <span className="text-[10px] tracking-wider uppercase text-[#A68A55]">
            {totalPages > 0 ? `Page ${page} of ${totalPages}` : "Catalogue Ready"}
          </span>
        </div>

        {/* Error State */}
        {errorMessage && !loading && (
          <div role="alert" className="p-6 bg-red-50 border border-red-200 text-red-800 space-y-3 text-xs">
            <div className="flex items-center space-x-2 font-semibold">
              <AlertCircle className="w-4 h-4" />
              <span>Catalogue Request Error</span>
            </div>
            <p>{errorMessage}</p>
            <button
              type="button"
              onClick={fetchCatalogue}
              className="min-h-[40px] px-4 py-2 bg-white border border-red-300 text-red-800 uppercase tracking-wider text-[10px] font-semibold"
            >
              Retry Request
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-[#F7F5F0] border border-[#E5E5EA] h-[440px] animate-pulse p-6 flex flex-col justify-end space-y-3">
                <div className="h-4 bg-[#EAE5DC] w-1/3" />
                <div className="h-6 bg-[#EAE5DC] w-3/4" />
                <div className="h-10 bg-[#EAE5DC] w-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center space-y-5 bg-[#F7F5F0] border border-[#E5E5EA] p-6 sm:p-12 max-w-3xl mx-auto">
            <h2 className="text-2xl font-serif text-[#111111]">
              {listingTypeFilter === "genuine" && catalogueMeta?.genuineCount === 0
                ? "No Genuine Client Listings Published Yet"
                : "No Matching Catalogue Entries Located"}
            </h2>
            <p className="text-xs sm:text-sm text-[#686868] max-w-lg mx-auto font-light leading-relaxed">
              {listingTypeFilter === "genuine" && catalogueMeta?.genuineCount === 0
                ? "Genuine inventory is added only after seller documentation review. You can view the illustrative Demonstration Catalogue, submit a sourcing request, or consign a piece."
                : "No records matched your current search or filter criteria. Reset filters or contact our advisory desk regarding specific acquisition mandates."}
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[44px] px-6 py-2.5 text-xs uppercase tracking-wider text-[#263A31] bg-white border border-[#263A31] hover:bg-[#EAE5DC]"
                >
                  Reset All Filters
                </button>
              )}
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => openInquiryModal()}
                  className="min-h-[44px] px-6 py-2.5 text-xs uppercase tracking-wider text-white bg-[#263A31] hover:bg-[#1B2A23]"
                >
                  Tell Us What You&apos;re Looking For
                </button>
              </MagneticButton>
              <Link
                href="/sell"
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-xs uppercase tracking-wider text-[#263A31] bg-white border border-[#E5E5EA] hover:border-[#A68A55]"
              >
                Consign a Piece
              </Link>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:items-start">
            {items.map((asset, idx) => {
              const verification = resolveVerificationDisplay(asset);
              const isSaved = savedAssetIds.includes(asset.id);

              return (
                <Parallax
                  key={asset.id || asset.slug}
                  fromYPercent={idx % 3 === 1 ? -4 : 4}
                  toYPercent={idx % 3 === 1 ? 4 : -4}
                  scrub={1.2}
                  className={idx % 3 === 1 ? "lg:mt-6" : ""}
                >
                  <article className="bg-white border border-[#E5E5EA] flex flex-col justify-between group hover:border-[#A68A55] transition-all duration-300 shadow-xs hover:shadow-md">
                    {/* Image Frame */}
                    <ApertureReveal delay={(idx % 3) * 0.08}>
                      <div
                        data-cursor="inspect"
                        className="relative h-60 sm:h-72 lg:h-80 w-full bg-[#1B2A23] overflow-hidden"
                      >
                        <LuxuryImage
                          src={asset.image}
                          alt={`${asset.title} — ${asset.makerOrArtist} | DARBAAR`}
                          fallbackTitle={asset.title}
                          categoryLabel={asset.categoryLabel}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />

                        {asset.isDemonstration ? (
                          <div className="absolute top-3 left-3 bg-[#111111]/85 text-[#F7F5F0] text-[9px] uppercase tracking-wider px-2.5 py-1 border border-[#C4AC79]/50 backdrop-blur-xs">
                            Demonstration Asset
                          </div>
                        ) : (
                          <div className="absolute top-3 left-3 bg-[#263A31]/90 text-[#F7F5F0] text-[9px] uppercase tracking-wider px-2.5 py-1 backdrop-blur-xs">
                            Advisory Listing
                          </div>
                        )}

                        <div className="absolute top-3 right-3 max-w-[54%] truncate bg-white/95 text-[#263A31] text-[9px] sm:text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 border border-[#E5E5EA] flex items-center gap-1">
                          {verification.isVerified && (
                            <ShieldCheck className="w-3 h-3 text-[#A68A55] flex-shrink-0" />
                          )}
                          <span className="truncate">{verification.label}</span>
                        </div>

                        {asset.isDemonstration && (
                          <div className="absolute bottom-0 inset-x-0 bg-[#111111]/80 text-[#EAE5DC] text-[9px] uppercase tracking-[0.18em] px-3 py-1.5 text-center border-t border-[#C4AC79]/30">
                            Illustrative Only — Not Available for Purchase
                          </div>
                        )}
                      </div>
                    </ApertureReveal>

                    {/* Editorial Body */}
                    <div className="p-5 sm:p-6 flex-grow flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] uppercase tracking-widest text-[#A68A55] font-medium">
                          <span>{asset.categoryLabel}</span>
                          <span>{asset.year}</span>
                        </div>

                        <Link href={`/asset/${asset.slug || asset.id}`} className="block group-hover:underline">
                          <h2 className="text-lg font-serif text-[#111111] font-normal leading-snug">
                            {asset.title}
                          </h2>
                        </Link>

                        <p className="text-xs text-[#263A31] font-medium">{asset.makerOrArtist}</p>

                        <p className="text-[11px] font-mono text-[#686868]">
                          Ref: {asset.referenceNumber}
                        </p>

                        {asset.conditionSummary && (
                          <p className="text-xs text-[#686868] line-clamp-2 font-light leading-relaxed">
                            {asset.conditionSummary}
                          </p>
                        )}
                      </div>

                      {/* Valuation & Actions */}
                      <div className="pt-4 border-t border-[#E5E5EA] space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-[10px] uppercase tracking-wider text-[#686868]">
                            {asset.isDemonstration ? "Indicative Range (Illustrative):" : "Indicative Valuation:"}
                          </span>
                          <span className="text-sm font-serif font-semibold text-[#263A31]">
                            {asset.valuationMaxUSD > 0
                              ? formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)
                              : "Upon Enquiry"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            href={`/asset/${asset.slug || asset.id}`}
                            className="flex-1 min-h-[44px] inline-flex items-center justify-center py-2.5 px-3 text-[10px] uppercase tracking-[0.16em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            onClick={() => openSpecimenModal(asset)}
                            className="min-h-[44px] py-2.5 px-3 text-[10px] uppercase tracking-[0.14em] font-medium text-[#111111] bg-[#F7F5F0] hover:bg-[#EAE5DC] border border-[#E5E5EA] transition-colors"
                          >
                            Summary
                          </button>

                          {!asset.isDemonstration && (
                            <button
                              type="button"
                              onClick={() => handleSaveToggle(asset)}
                              aria-label={isSaved ? "Remove from saved collection" : "Save to collection"}
                              title={isSaved ? "Saved in collection" : "Save to collection"}
                              className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center border transition-colors ${
                                isSaved
                                  ? "bg-[#263A31] border-[#263A31] text-[#C4AC79]"
                                  : "bg-white border-[#E5E5EA] text-[#686868] hover:border-[#A68A55]"
                              }`}
                            >
                              <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </Parallax>
              );
            })}
          </div>
        ) : (
          /* Archival List View */
          <div className="bg-white border border-[#E5E5EA] overflow-hidden rounded-xs shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="bg-[#F7F5F0] text-[#686868] uppercase text-[10px] tracking-wider border-b border-[#E5E5EA]">
                  <tr>
                    <th className="p-4">Reference</th>
                    <th className="p-4">Work &amp; Maker</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Verification Status</th>
                    <th className="p-4">Indicative Valuation</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5EA]">
                  {items.map((asset) => {
                    const verification = resolveVerificationDisplay(asset);
                    return (
                      <tr key={asset.id || asset.slug} className="hover:bg-[#F7F5F0]/60 transition-colors">
                        <td className="p-4 font-mono text-[#111111] whitespace-nowrap">
                          {asset.referenceNumber}
                        </td>
                        <td className="p-4">
                          <Link
                            href={`/asset/${asset.slug || asset.id}`}
                            className="font-serif text-sm text-[#111111] font-medium hover:underline block"
                          >
                            {asset.title}
                          </Link>
                          <span className="text-[#686868] text-xs">
                            {asset.makerOrArtist} ({asset.year})
                          </span>
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-block px-2 py-0.5 text-[9px] uppercase tracking-wider border ${
                              asset.isDemonstration
                                ? "bg-[#F7F5F0] border-[#A68A55]/40 text-[#111111]"
                                : "bg-[#263A31] border-[#263A31] text-white"
                            }`}
                          >
                            {asset.isDemonstration ? "Demonstration Asset" : "Advisory Listing"}
                          </span>
                        </td>
                        <td className="p-4 text-[11px] text-[#263A31]">{verification.label}</td>
                        <td className="p-4 font-serif font-semibold text-[#263A31] whitespace-nowrap">
                          {asset.valuationMaxUSD > 0
                            ? formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)
                            : "Upon Enquiry"}
                        </td>
                        <td className="p-4 text-right space-x-2 whitespace-nowrap">
                          <Link
                            href={`/asset/${asset.slug || asset.id}`}
                            className="inline-block px-3 py-1.5 text-[10px] uppercase tracking-wider text-white bg-[#263A31] hover:bg-[#1B2A23]"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Server-Side Pagination Controls */}
        {totalPages > 1 && !loading && (
          <nav
            aria-label="Catalogue pagination"
            className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#E5E5EA]"
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] inline-flex items-center space-x-1.5 px-4 py-2 text-xs uppercase tracking-wider border border-[#E5E5EA] bg-white hover:bg-[#F7F5F0] text-[#111111] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <div className="flex items-center space-x-1.5">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={page === pageNum ? "page" : undefined}
                    onClick={() => setPage(pageNum)}
                    className={`min-w-[40px] min-h-[40px] px-3 text-xs font-mono border transition-colors ${
                      page === pageNum
                        ? "bg-[#263A31] text-white border-[#263A31]"
                        : "bg-white text-[#111111] border-[#E5E5EA] hover:border-[#A68A55]"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[44px] inline-flex items-center space-x-1.5 px-4 py-2 text-xs uppercase tracking-wider border border-[#E5E5EA] bg-white hover:bg-[#F7F5F0] text-[#111111] disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </nav>
        )}

        {/* Standardized Settlement Disclosure Footer Bar */}
        <div className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] text-[11px] text-[#686868] font-light leading-relaxed">
          <strong className="text-[#111111]">Catalogue &amp; Settlement Notice:</strong>{" "}
          {ESCROW_SETTLEMENT_DISCLOSURE}
        </div>
      </section>
    </div>
  );
}
