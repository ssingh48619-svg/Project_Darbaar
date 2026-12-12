"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  User,
  Globe,
  ChevronDown,
  Menu,
  X,
  Shield,
  Sun,
  Moon,
  LogOut,
  ArrowUpRight,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { CURRENCIES, SupportedCurrency } from "@/lib/currency";
import { DarbaarCrest } from "@/components/DarbaarCrest";
import { MagneticButton } from "@/components/motion";
import { useReducedMotion } from "@/lib/motion";

// Tweakable Header Scroll Motion Constants
const HEADER_SCROLL_THRESHOLD_PX = 80;
const HEADER_HIDE_DELTA_PX = 6;

interface NavDropdownItem {
  label: string;
  subtitle: string;
  href: string;
  isArchiveFooter?: boolean;
}

const COLLECTIONS_ITEMS: NavDropdownItem[] = [
  {
    label: "Fine Art",
    subtitle: "Court miniatures, modernist & classical works",
    href: "/fine-art",
  },
  {
    label: "Timepieces",
    subtitle: "Haute horlogerie & royal complications",
    href: "/timepieces",
  },
  {
    label: "Rare Collectibles",
    subtitle: "Objets d'art, manuscripts & rare artifacts",
    href: "/collectibles",
  },
  {
    label: "View All Archives",
    subtitle: "Explore the complete curated catalogue",
    href: "/marketplace",
    isArchiveFooter: true,
  },
];

const ADVISORY_ITEMS: NavDropdownItem[] = [
  {
    label: "Private Advisory",
    subtitle: "Bespoke acquisition & collection mandates",
    href: "/advisory",
  },
  {
    label: "Provenance & Authentication",
    subtitle: "Verification stages & documentation review",
    href: "/provenance",
  },
  {
    label: "Consign With DARBAAR",
    subtitle: "Confidential consignment intake & valuation review",
    href: "/sell",
  },
];

export function Header() {
  const pathname = usePathname();
  const {
    currency,
    setCurrency,
    openSearch,
    openInquiryModal,
    theme,
    toggleTheme,
    currentUser,
    logoutUser,
  } = useDarbaar();
  const reducedMotion = useReducedMotion();
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<"collections" | "advisory" | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(true);
  const [mobileAdvisoryOpen, setMobileAdvisoryOpen] = useState(true);
  const [isScrolledPastThreshold, setIsScrolledPastThreshold] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const lastScrollYRef = useRef(0);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const utilityBarRef = useRef<HTMLDivElement>(null);
  const collectionsBtnRef = useRef<HTMLButtonElement>(null);
  const advisoryBtnRef = useRef<HTMLButtonElement>(null);
  const collectionsPanelRef = useRef<HTMLDivElement>(null);
  const advisoryPanelRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isCollectionsActive =
    pathname === "/fine-art" ||
    pathname === "/timepieces" ||
    pathname === "/collectibles" ||
    pathname === "/marketplace" ||
    pathname?.startsWith("/asset/");
  const isAdvisoryActive =
    pathname === "/advisory" || pathname === "/provenance" || pathname === "/sell";

  const clearHoverTimer = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const openDesktopDropdown = (name: "collections" | "advisory") => {
    clearHoverTimer();
    setCurrencyDropdownOpen(false);
    setAccountDropdownOpen(false);
    setActiveDropdown(name);
  };

  const scheduleCloseDesktopDropdown = () => {
    clearHoverTimer();
    hoverCloseTimerRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 120);
  };

  // Close drawer and dropdowns on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
    setCurrencyDropdownOpen(false);
    setAccountDropdownOpen(false);
  }, [pathname]);

  // Outside-click dismissal & Escape key handling for desktop nav and utility dropdowns
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (activeDropdown && desktopNavRef.current && !desktopNavRef.current.contains(target)) {
        setActiveDropdown(null);
      }
      if (
        (currencyDropdownOpen || accountDropdownOpen) &&
        utilityBarRef.current &&
        !utilityBarRef.current.contains(target)
      ) {
        setCurrencyDropdownOpen(false);
        setAccountDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (activeDropdown) {
        e.preventDefault();
        const triggerToFocus =
          activeDropdown === "collections" ? collectionsBtnRef.current : advisoryBtnRef.current;
        setActiveDropdown(null);
        triggerToFocus?.focus();
      } else if (currencyDropdownOpen || accountDropdownOpen) {
        setCurrencyDropdownOpen(false);
        setAccountDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearHoverTimer();
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDropdown, currencyDropdownOpen, accountDropdownOpen]);

  // Body scroll lock, Lenis stop event, Escape key & focus trap for mobile drawer (<1024px)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("darbaar:drawer", { detail: mobileMenuOpen }));
    if (!mobileMenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;

    const getFocusables = () => {
      if (!drawer) return [];
      return Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    // Focus first close/search interactive element inside drawer
    const timer = setTimeout(() => {
      const items = getFocusables();
      if (items[0]) items[0].focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileMenuOpen(false);
        menuBtnRef.current?.focus();
        return;
      }
      if (e.key === "Tab") {
        const items = getFocusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Smart scroll hide/show + gold hairline after 80px
  useEffect(() => {
    lastScrollYRef.current = window.scrollY || 0;

    const handleScroll = () => {
      const currentY = window.scrollY || 0;
      const pastThreshold = currentY > HEADER_SCROLL_THRESHOLD_PX;
      setIsScrolledPastThreshold(pastThreshold);

      if (
        reducedMotion ||
        mobileMenuOpen ||
        currencyDropdownOpen ||
        accountDropdownOpen ||
        activeDropdown !== null
      ) {
        setIsHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      if (!pastThreshold) {
        setIsHidden(false);
      } else if (currentY - lastScrollYRef.current > HEADER_HIDE_DELTA_PX) {
        setIsHidden(true);
      } else if (lastScrollYRef.current - currentY > HEADER_HIDE_DELTA_PX) {
        setIsHidden(false);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [reducedMotion, mobileMenuOpen, currencyDropdownOpen, accountDropdownOpen, activeDropdown]);

  return (
    <>
      <header
        style={{
          transition:
            "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.9s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.9s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`sticky top-0 z-40 w-full border-b will-change-transform ${
          isScrolledPastThreshold
            ? "bg-white/90 backdrop-blur-md border-[#A68A55]/45 shadow-sm"
            : "bg-white/98 backdrop-blur-xs border-[#E5E5EA]"
        } ${isHidden ? "-translate-y-full" : "translate-y-0"}`}
      >
        {/* 1. Top Utility Row — Desktop (>=1024px) full controls; Mobile/Tablet single-line truncated tagline */}
        <div className="bg-[#263A31] text-[#F7F5F0] text-xs py-1.5 lg:py-2 border-b border-[#1B2A23]">
          <div className="darbaar-container flex items-center justify-between gap-4">
            <div className="flex items-center space-x-2 text-[10px] lg:text-[11px] tracking-[0.2em] uppercase text-[#EAE5DC]/90 font-light min-w-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C4AC79] flex-shrink-0"></span>
              <span className="truncate">Where Heritage Meets Rarity</span>
            </div>

            {/* Desktop Utilities (below 1024px these move into the hamburger drawer) */}
            <div ref={utilityBarRef} className="hidden lg:flex items-center space-x-4 xl:space-x-5 text-[11px] tracking-wider flex-shrink-0">
              {/* Currency Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                  className="flex items-center space-x-1.5 text-[#EAE5DC] hover:text-white transition-colors py-0.5 whitespace-nowrap"
                  title="Select Valuation Currency"
                >
                  <Globe className="w-3.5 h-3.5 text-[#C4AC79] flex-shrink-0" />
                  <span className="font-semibold tracking-wide text-white">
                    {CURRENCIES[currency]?.flag} {currency} ({CURRENCIES[currency]?.symbol})
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#C4AC79] flex-shrink-0" />
                </button>

                {currencyDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E5E5EA] shadow-xl py-2 z-50 rounded-xs text-[#111111]">
                    <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-[#5A5A5A] border-b border-[#E5E5EA]/60 font-medium">
                      Valuation Currency
                    </div>
                    {(Object.keys(CURRENCIES) as SupportedCurrency[]).map((currKey) => {
                      const meta = CURRENCIES[currKey];
                      const isSelected = currency === currKey;
                      return (
                        <button
                          key={currKey}
                          type="button"
                          onClick={() => {
                            setCurrency(currKey);
                            setCurrencyDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-[#F7F5F0] transition-colors ${
                            isSelected ? "bg-[#F7F5F0] text-[#111111] font-semibold" : "text-[#5A5A5A]"
                          }`}
                        >
                          <span className="flex items-center space-x-2">
                            <span>{meta.flag}</span>
                            <span>{meta.code}</span>
                          </span>
                          <span className="text-[11px] text-[#745B2D]">{meta.symbol}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center space-x-1 text-[#EAE5DC] hover:text-[#C4AC79] transition-colors whitespace-nowrap"
                title={theme === "dark" ? "Switch to Gallery Light Mode" : "Switch to Vault Dark Mode"}
                aria-label="Toggle Theme Mode"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#C4AC79]" />
                    <span className="text-[10px] uppercase tracking-wider font-medium">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#C4AC79]" />
                    <span className="text-[10px] uppercase tracking-wider font-medium">Dark</span>
                  </>
                )}
              </button>

              {/* Quick Search */}
              <button
                type="button"
                onClick={openSearch}
                className="text-[#EAE5DC] hover:text-white transition-colors flex items-center space-x-1 py-0.5 whitespace-nowrap"
                title="Search Catalogue"
                aria-label="Search Catalogue"
              >
                <Search className="w-3.5 h-3.5 text-[#C4AC79]" />
                <span>Search</span>
              </button>

              {/* Account / Auth */}
              {currentUser ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                    className="text-[#EAE5DC] hover:text-white transition-colors flex items-center space-x-1.5 py-0.5 whitespace-nowrap"
                    title="Your Vault Account"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"></span>
                    <span className="font-medium text-white max-w-[90px] truncate">
                      {currentUser.fullName?.split(" ")[0] || "Account"}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#C4AC79] flex-shrink-0" />
                  </button>

                  {accountDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E5EA] shadow-xl py-2 z-50 rounded-xs text-[#111111]">
                      <div className="px-4 py-2 border-b border-[#E5E5EA] bg-[#F7F5F0]">
                        <p className="text-xs font-semibold text-[#111111] truncate">{currentUser.fullName}</p>
                        <p className="text-[10px] text-[#5A5A5A] truncate font-mono">{currentUser.email}</p>
                        <span className="inline-block mt-1 text-[9px] uppercase tracking-wider px-2 py-0.5 bg-[#263A31] text-[#C4AC79] font-medium">
                          {currentUser.role?.toUpperCase() || "COLLECTOR"}
                        </span>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-[#111111] hover:bg-[#F7F5F0] transition-colors"
                      >
                        My Collection Portfolio
                      </Link>
                      {(currentUser.role === "admin" || currentUser.role === "advisor") && (
                        <Link
                          href="/admin"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="block px-4 py-2 text-xs text-[#263A31] font-semibold hover:bg-[#F7F5F0] transition-colors border-t border-[#E5E5EA]/60"
                        >
                          Control Desk →
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setAccountDropdownOpen(false);
                          logoutUser();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-700 hover:bg-red-50 flex items-center space-x-1.5 border-t border-[#E5E5EA] transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5 text-red-600" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-[11px] whitespace-nowrap">
                  <Link
                    href="/login"
                    className="text-[#EAE5DC] hover:text-white transition-colors flex items-center space-x-1 font-medium"
                  >
                    <User className="w-3.5 h-3.5 text-[#C4AC79]" />
                    <span>Login</span>
                  </Link>
                  <span className="text-[#EAE5DC]/40">/</span>
                  <Link
                    href="/register"
                    className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-[#C4AC79] text-[#111111] font-bold hover:bg-[#d6be8e] transition-colors rounded-xs"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {/* Private Appointment CTA */}
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="text-[#C4AC79] hover:text-white transition-colors flex items-center gap-1 font-medium underline underline-offset-4 decoration-[#A68A55]/60 whitespace-nowrap"
              >
                <Shield className="w-3 h-3" />
                <span>Private Appointment</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Main Editorial Header Bar */}
        <div className="darbaar-container">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            {/* Left: Brand Crest & Typography */}
            <Link
              href="/"
              className="group min-h-[46px] py-1 flex items-center space-x-2.5 sm:space-x-3 min-w-0 sm:flex-shrink-0"
            >
              <div className="relative p-0.5 rounded-sm bg-gradient-to-br from-[#C4AC79]/40 via-transparent to-[#A68A55]/20 flex-shrink-0">
                <DarbaarCrest className="w-9 h-9 sm:w-10 sm:h-10 shadow-sm transition-transform" />
              </div>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-lg sm:text-2xl font-serif tracking-[0.16em] sm:tracking-[0.22em] text-[#111111] font-normal group-hover:text-[#745B2D] transition-colors uppercase leading-tight whitespace-nowrap">
                  DARBAAR
                </span>
                <span className="text-[8px] sm:text-[9px] tracking-[0.14em] sm:tracking-[0.26em] text-[#5A5A5A] uppercase font-light -mt-0.5 truncate max-w-full">
                  Where Heritage Meets Rarity
                </span>
              </div>
            </Link>

            {/* Center: Desktop Editorial Nav (4 grouped top-level items >=1024px) */}
            <nav
              ref={desktopNavRef}
              aria-label="Main Navigation"
              className="hidden lg:flex items-center space-x-6 xl:space-x-9 flex-shrink-0"
            >
              {/* 1. THE HOUSE */}
              <Link
                href="/about"
                className={`darbaar-gold-sweep text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-300 py-2 border-b-2 ${
                  pathname === "/about"
                    ? "text-[#111111] border-[#A68A55] font-semibold"
                    : "text-[#5A5A5A] border-transparent hover:text-[#111111]"
                }`}
              >
                The House
              </Link>

              {/* 2. COLLECTIONS Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => openDesktopDropdown("collections")}
                onMouseLeave={scheduleCloseDesktopDropdown}
                onBlur={(e) => {
                  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
                    setActiveDropdown((prev) => (prev === "collections" ? null : prev));
                  }
                }}
              >
                <button
                  ref={collectionsBtnRef}
                  type="button"
                  aria-expanded={activeDropdown === "collections"}
                  aria-haspopup="true"
                  aria-controls="nav-collections-menu"
                  onClick={() =>
                    setActiveDropdown((prev) => (prev === "collections" ? null : "collections"))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      openDesktopDropdown("collections");
                      setTimeout(() => {
                        collectionsPanelRef.current?.querySelector("a")?.focus();
                      }, 20);
                    }
                  }}
                  className={`darbaar-gold-sweep inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-300 py-2 border-b-2 ${
                    isCollectionsActive || activeDropdown === "collections"
                      ? "text-[#111111] border-[#A68A55] font-semibold"
                      : "text-[#5A5A5A] border-transparent hover:text-[#111111]"
                  }`}
                >
                  <span>Collections</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#A68A55] transition-transform duration-300 ${
                      activeDropdown === "collections" ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {activeDropdown === "collections" && (
                    <motion.div
                      id="nav-collections-menu"
                      ref={collectionsPanelRef}
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: reducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-0 top-full pt-2.5 w-80 z-50"
                    >
                      <div className="bg-[#F8F6F2] border border-[#E5E5EA] shadow-xl p-2.5 rounded-xs">
                        <div className="px-3 py-1.5 border-b border-[#E5E5EA]/80 mb-1.5">
                          <span className="text-[9px] uppercase tracking-[0.22em] text-[#745B2D] font-semibold">
                            Curated Disciplines
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          {COLLECTIONS_ITEMS.map((item) => {
                            const isItemActive = pathname === item.href;
                            if (item.isArchiveFooter) {
                              return (
                                <div key={item.href} className="pt-1.5 mt-1.5 border-t border-[#E5E5EA]/80">
                                  <Link
                                    href={item.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className={`flex items-center justify-between px-3 py-2.5 rounded-xs transition-colors group/item ${
                                      isItemActive
                                        ? "bg-[#F0ECE3] text-[#263A31]"
                                        : "hover:bg-[#F0ECE3] text-[#263A31]"
                                    }`}
                                  >
                                    <div>
                                      <span className="block text-[11px] uppercase tracking-[0.16em] font-semibold">
                                        {item.label}
                                      </span>
                                      <span className="block text-[11px] text-[#5A5A5A] font-light mt-0.5">
                                        {item.subtitle}
                                      </span>
                                    </div>
                                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A68A55] flex-shrink-0 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 transition-transform" />
                                  </Link>
                                </div>
                              );
                            }
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setActiveDropdown(null)}
                                className={`block px-3 py-2.5 rounded-xs transition-colors group/item ${
                                  isItemActive ? "bg-[#F0ECE3]" : "hover:bg-[#F0ECE3]"
                                }`}
                              >
                                <span
                                  className={`block font-serif text-base leading-snug transition-colors ${
                                    isItemActive
                                      ? "text-[#745B2D] font-semibold"
                                      : "text-[#111111] font-medium group-hover/item:text-[#745B2D]"
                                  }`}
                                >
                                  {item.label}
                                </span>
                                <span className="block text-[11px] text-[#5A5A5A] font-light leading-snug mt-0.5">
                                  {item.subtitle}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 3. PRIVATE SALES */}
              <Link
                href="/private-sales"
                className={`darbaar-gold-sweep text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-300 py-2 border-b-2 ${
                  pathname === "/private-sales"
                    ? "text-[#111111] border-[#A68A55] font-semibold"
                    : "text-[#5A5A5A] border-transparent hover:text-[#111111]"
                }`}
              >
                Private Sales
              </Link>

              {/* 4. ADVISORY Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => openDesktopDropdown("advisory")}
                onMouseLeave={scheduleCloseDesktopDropdown}
                onBlur={(e) => {
                  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
                    setActiveDropdown((prev) => (prev === "advisory" ? null : prev));
                  }
                }}
              >
                <button
                  ref={advisoryBtnRef}
                  type="button"
                  aria-expanded={activeDropdown === "advisory"}
                  aria-haspopup="true"
                  aria-controls="nav-advisory-menu"
                  onClick={() =>
                    setActiveDropdown((prev) => (prev === "advisory" ? null : "advisory"))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      openDesktopDropdown("advisory");
                      setTimeout(() => {
                        advisoryPanelRef.current?.querySelector("a")?.focus();
                      }, 20);
                    }
                  }}
                  className={`darbaar-gold-sweep inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-300 py-2 border-b-2 ${
                    isAdvisoryActive || activeDropdown === "advisory"
                      ? "text-[#111111] border-[#A68A55] font-semibold"
                      : "text-[#5A5A5A] border-transparent hover:text-[#111111]"
                  }`}
                >
                  <span>Advisory</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#A68A55] transition-transform duration-300 ${
                      activeDropdown === "advisory" ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {activeDropdown === "advisory" && (
                    <motion.div
                      id="nav-advisory-menu"
                      ref={advisoryPanelRef}
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: reducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-full pt-2.5 w-76 z-50"
                    >
                      <div className="bg-[#F8F6F2] border border-[#E5E5EA] shadow-xl p-2.5 rounded-xs">
                        <div className="px-3 py-1.5 border-b border-[#E5E5EA]/80 mb-1.5">
                          <span className="text-[9px] uppercase tracking-[0.22em] text-[#745B2D] font-semibold">
                            Counsel & Stewardship
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          {ADVISORY_ITEMS.map((item) => {
                            const isItemActive = pathname === item.href;
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setActiveDropdown(null)}
                                className={`block px-3 py-2.5 rounded-xs transition-colors group/item ${
                                  isItemActive ? "bg-[#F0ECE3]" : "hover:bg-[#F0ECE3]"
                                }`}
                              >
                                <span
                                  className={`block font-serif text-base leading-snug transition-colors ${
                                    isItemActive
                                      ? "text-[#745B2D] font-semibold"
                                      : "text-[#111111] font-medium group-hover/item:text-[#745B2D]"
                                  }`}
                                >
                                  {item.label}
                                </span>
                                <span className="block text-[11px] text-[#5A5A5A] font-light leading-snug mt-0.5">
                                  {item.subtitle}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            {/* Right: Desktop CTA (>=1024px) & Mobile Drawer Trigger (<1024px) */}
            <div className="flex items-center space-x-2 flex-shrink-0">
              <MagneticButton className="hidden lg:inline-block">
                <button
                  type="button"
                  onClick={() => openInquiryModal()}
                  className="darbaar-gold-sweep min-h-[44px] inline-flex items-center justify-center px-4 xl:px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] border border-[#263A31] transition-colors duration-500 shadow-xs whitespace-nowrap"
                >
                  Private Advisory
                </button>
              </MagneticButton>

              <button
                ref={menuBtnRef}
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-[#111111] hover:text-[#745B2D] transition-colors"
                aria-label="Toggle Navigation"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Height 100dvh Mobile & Tablet Drawer (<1024px) with Focus Trap */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          className="lg:hidden fixed inset-0 z-50 h-[100dvh] w-full bg-[#F7F5F0] text-[#111111] flex flex-col overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          {/* Drawer Header Bar */}
          <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-[#E5E5EA] bg-white flex-shrink-0">
            <div className="flex items-center space-x-2.5">
              <DarbaarCrest className="w-8 h-8" />
              <span className="text-lg font-serif tracking-[0.18em] uppercase text-[#111111]">
                DARBAAR
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                menuBtnRef.current?.focus();
              }}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#111111] hover:text-[#745B2D]"
              aria-label="Close Navigation Menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="px-4 sm:px-6 py-5 space-y-5 flex-1">
            {/* Search Button */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openSearch();
              }}
              className="w-full min-h-[44px] flex items-center space-x-2.5 px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#5A5A5A] hover:border-[#A68A55] transition-colors text-left"
            >
              <Search className="w-4 h-4 text-[#745B2D] flex-shrink-0" />
              <span className="truncate">Search catalogue, makers, or references...</span>
            </button>

            {/* Grouped Mobile Navigation matching Desktop Structure */}
            <nav aria-label="Mobile Navigation" className="flex flex-col">
              {/* 1. The House */}
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[44px] flex items-center justify-between text-xs uppercase tracking-[0.16em] py-2.5 border-b border-[#E5E5EA]/70 font-medium transition-colors ${
                  pathname === "/about" ? "text-[#263A31] font-semibold" : "text-[#111111] hover:text-[#745B2D]"
                }`}
              >
                <span>The House</span>
              </Link>

              {/* 2. Collections Group */}
              <div className="border-b border-[#E5E5EA]/70">
                <button
                  type="button"
                  aria-expanded={mobileCollectionsOpen}
                  aria-controls="drawer-collections-group"
                  onClick={() => setMobileCollectionsOpen((prev) => !prev)}
                  className={`w-full min-h-[44px] flex items-center justify-between text-xs uppercase tracking-[0.16em] py-2.5 font-medium transition-colors ${
                    isCollectionsActive ? "text-[#263A31] font-semibold" : "text-[#111111] hover:text-[#745B2D]"
                  }`}
                >
                  <span>Collections</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#A68A55] transition-transform duration-300 ${
                      mobileCollectionsOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>
                {mobileCollectionsOpen && (
                  <div id="drawer-collections-group" className="pb-3 pl-3 space-y-1">
                    {COLLECTIONS_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block py-2 px-3 rounded-xs transition-colors ${
                          pathname === item.href
                            ? "bg-white text-[#263A31]"
                            : "text-[#111111] hover:bg-white/60"
                        }`}
                      >
                        <span
                          className={`block ${
                            item.isArchiveFooter
                              ? "text-[11px] uppercase tracking-[0.15em] font-semibold text-[#263A31]"
                              : "font-serif text-sm font-medium"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="block text-[11px] text-[#5A5A5A] font-light mt-0.5">
                          {item.subtitle}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Private Sales */}
              <Link
                href="/private-sales"
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[44px] flex items-center justify-between text-xs uppercase tracking-[0.16em] py-2.5 border-b border-[#E5E5EA]/70 font-medium transition-colors ${
                  pathname === "/private-sales"
                    ? "text-[#263A31] font-semibold"
                    : "text-[#111111] hover:text-[#745B2D]"
                }`}
              >
                <span>Private Sales</span>
              </Link>

              {/* 4. Advisory Group */}
              <div className="border-b border-[#E5E5EA]/70">
                <button
                  type="button"
                  aria-expanded={mobileAdvisoryOpen}
                  aria-controls="drawer-advisory-group"
                  onClick={() => setMobileAdvisoryOpen((prev) => !prev)}
                  className={`w-full min-h-[44px] flex items-center justify-between text-xs uppercase tracking-[0.16em] py-2.5 font-medium transition-colors ${
                    isAdvisoryActive ? "text-[#263A31] font-semibold" : "text-[#111111] hover:text-[#745B2D]"
                  }`}
                >
                  <span>Advisory</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#A68A55] transition-transform duration-300 ${
                      mobileAdvisoryOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>
                {mobileAdvisoryOpen && (
                  <div id="drawer-advisory-group" className="pb-3 pl-3 space-y-1">
                    {ADVISORY_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block py-2 px-3 rounded-xs transition-colors ${
                          pathname === item.href
                            ? "bg-white text-[#263A31]"
                            : "text-[#111111] hover:bg-white/60"
                        }`}
                      >
                        <span className="block font-serif text-sm font-medium">{item.label}</span>
                        <span className="block text-[11px] text-[#5A5A5A] font-light mt-0.5">
                          {item.subtitle}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* Drawer Settings: Theme Toggle + Valuation Currency */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between min-h-[44px] text-xs text-[#5A5A5A]">
                <span className="font-medium text-[#111111]">Theme Mode</span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="min-h-[44px] flex items-center space-x-2 px-4 py-2 text-xs border border-[#E5E5EA] rounded-xs font-medium text-[#111111] bg-white"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-4 h-4 text-[#C4AC79]" />
                      <span>Gallery Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-[#263A31]" />
                      <span>Vault Dark</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between min-h-[44px] text-xs text-[#5A5A5A] gap-3">
                <label htmlFor="drawer-currency-select" className="font-medium text-[#111111]">
                  Valuation Currency
                </label>
                <select
                  id="drawer-currency-select"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                  className="min-h-[44px] bg-white border border-[#E5E5EA] px-3 py-2 text-xs font-semibold text-[#111111] rounded-xs focus:outline-none focus:border-[#A68A55]"
                >
                  {(Object.keys(CURRENCIES) as SupportedCurrency[]).map((currKey) => (
                    <option key={currKey} value={currKey}>
                      {CURRENCIES[currKey].flag} {currKey} ({CURRENCIES[currKey].symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Client Auth Controls */}
            {currentUser ? (
              <div className="p-4 bg-white border border-[#E5E5EA] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111111] truncate">{currentUser.fullName}</span>
                  <span className="text-[9px] uppercase px-2 py-0.5 bg-[#263A31] text-[#C4AC79] flex-shrink-0">
                    {currentUser.role?.toUpperCase()}
                  </span>
                </div>
                <p className="text-[11px] text-[#5A5A5A] font-mono truncate">{currentUser.email}</p>
                <div className="pt-2 flex items-center justify-between border-t border-[#E5E5EA] gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] inline-flex items-center text-xs text-[#263A31] font-semibold"
                  >
                    My Portfolio →
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logoutUser();
                    }}
                    className="min-h-[44px] inline-flex items-center space-x-1 text-xs text-red-700 font-medium px-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center justify-center py-2.5 text-xs uppercase tracking-wider font-semibold text-[#111111] bg-white border border-[#E5E5EA]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center justify-center py-2.5 text-xs uppercase tracking-wider font-semibold text-white bg-[#263A31]"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Private Appointment Primary Drawer CTA */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openInquiryModal();
              }}
              className="w-full min-h-[48px] flex items-center justify-center space-x-2 py-3 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#C4AC79]" />
              <span>Private Appointment</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
