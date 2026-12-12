"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Shield,
  FileText,
  Clock,
  Plus,
  Inbox,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Trash2,
  ExternalLink,
  Upload,
  User as UserIcon,
  Lock,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { LuxuryImage } from "@/components/LuxuryImage";
import { darbaarApi } from "@/lib/api";
import { resolveVerificationDisplay } from "@/lib/disclosures";

type DashboardTab =
  | "overview"
  | "collection"
  | "enquiries"
  | "consignments"
  | "documents"
  | "profile";

const VALID_TABS: DashboardTab[] = [
  "overview",
  "collection",
  "enquiries",
  "consignments",
  "documents",
  "profile",
];

export default function ClientDashboardPage() {
  const {
    formatAmount,
    formatRange,
    openInquiryModal,
    currentUser,
    loadingAuth,
    refreshCurrentUser,
    refreshCollection,
    currency,
  } = useDarbaar();

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [collectionData, setCollectionData] = useState<{
    assets: any[];
    totalEstimatedValueUSD: number;
  }>({ assets: [], totalEstimatedValueUSD: 0 });
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [consignments, setConsignments] = useState<any[]>([]);
  const [valuations, setValuations] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);

  // Consignment interaction state
  const [expandedConsignmentId, setExpandedConsignmentId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [decisionNoteByValId, setDecisionNoteByValId] = useState<Record<string, string>>({});
  const [withdrawReasonByConId, setWithdrawReasonByConId] = useState<Record<string, string>>({});

  // Profile edit state
  const [profileFullName, setProfileFullName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileCountry, setProfileCountry] = useState("");
  const [profileCurrency, setProfileCurrency] = useState("USD");
  const [profileSalon, setProfileSalon] = useState("Geneva");
  const [savingProfile, setSavingProfile] = useState(false);

  // Read initial tab query parameter
  useEffect(() => {
    if (typeof window === "undefined") return;
    const param = new URLSearchParams(window.location.search).get("tab") as DashboardTab | null;
    if (param && VALID_TABS.includes(param)) {
      setActiveTab(param);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      setProfileFullName(currentUser.fullName || "");
      setProfilePhone(currentUser.phone || "");
      setProfileCountry(currentUser.country || "");
      setProfileCurrency(currentUser.preferredCurrency || "USD");
      setProfileSalon(currentUser.preferredSalon || "Geneva");
    }
  }, [currentUser]);

  const loadDashboardData = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("darbaar_token") || "" : "";
    if (!token || !currentUser) {
      setLoadingData(false);
      return;
    }

    try {
      setLoadingData(true);
      setLoadError("");
      const [colRes, enqRes, conRes, valRes, docRes] = await Promise.all([
        darbaarApi.collection.getMy(token),
        darbaarApi.enquiries.getMy(token),
        darbaarApi.consignments.getMy({ limit: 50 }, token),
        darbaarApi.valuations.getMy(token),
        darbaarApi.documents.getMy(token),
      ]);

      const rawSaved = Array.isArray(colRes?.collection?.assetIds)
        ? colRes.collection.assetIds.filter((a: any) => a && typeof a === "object" && !a.isDemonstration)
        : [];
      setCollectionData({
        assets: rawSaved,
        totalEstimatedValueUSD: Number(colRes?.collection?.totalEstimatedValueUSD) || 0,
      });
      setEnquiries(Array.isArray(enqRes?.enquiries) ? enqRes.enquiries : []);
      setConsignments(Array.isArray(conRes?.consignments) ? conRes.consignments : []);
      setValuations(Array.isArray(valRes?.valuations) ? valRes.valuations : []);
      setDocuments(Array.isArray(docRes?.documents) ? docRes.documents : []);
    } catch (err: any) {
      setLoadError(err?.message || "Unable to load your Client Vault records.");
    } finally {
      setLoadingData(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!loadingAuth && currentUser) {
      loadDashboardData();
    } else if (!loadingAuth && !currentUser) {
      setLoadingData(false);
    }
  }, [loadingAuth, currentUser, loadDashboardData]);

  const activeEnquiriesCount = useMemo(
    () => enquiries.filter((e) => e.status !== "closed").length,
    [enquiries]
  );

  const activeConsignmentsCount = useMemo(
    () =>
      consignments.filter((c) => !["Closed", "Rejected", "Withdrawn", "Sold"].includes(c.status))
        .length,
    [consignments]
  );

  const pendingProposalsCount = useMemo(
    () => valuations.filter((v) => v.sellerDecision === "pending").length,
    [valuations]
  );

  const handleRemoveSaved = async (assetId: string) => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setBusyId(assetId);
      setNotice(null);
      await darbaarApi.collection.remove(assetId, token);
      await Promise.all([loadDashboardData(), refreshCollection()]);
      setNotice({ type: "success", message: "Asset removed from your saved collection." });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to remove saved asset." });
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmitDraft = async (consignmentId: string) => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setBusyId(consignmentId);
      setNotice(null);
      const res = await darbaarApi.consignments.submitDraft(consignmentId, token);
      await loadDashboardData();
      setNotice({
        type: "success",
        message: res.message || "Consignment draft submitted for review.",
      });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to submit consignment draft." });
    } finally {
      setBusyId(null);
    }
  };

  const handleResubmitForReview = async (consignmentId: string) => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setBusyId(consignmentId);
      setNotice(null);
      await darbaarApi.consignments.transitionStatus(
        consignmentId,
        {
          status: "Under Review",
          note: "Additional documentation uploaded by seller for advisory review.",
        },
        token
      );
      await loadDashboardData();
      setNotice({ type: "success", message: "Consignment returned to Under Review." });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to resubmit consignment." });
    } finally {
      setBusyId(null);
    }
  };

  const handleWithdrawConsignment = async (consignmentId: string) => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setBusyId(consignmentId);
      setNotice(null);
      await darbaarApi.consignments.transitionStatus(
        consignmentId,
        {
          status: "Withdrawn",
          reason: withdrawReasonByConId[consignmentId]?.trim() || "Withdrawn by seller.",
        },
        token
      );
      await loadDashboardData();
      setNotice({ type: "success", message: "Consignment withdrawn." });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to withdraw consignment." });
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadSupportingForConsignment = async (
    e: React.ChangeEvent<HTMLInputElement>,
    consignmentId: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;

    try {
      setBusyId(consignmentId);
      setNotice(null);
      await darbaarApi.documents.upload(
        file,
        { documentType: "provenance", consignmentId },
        token
      );
      await loadDashboardData();
      setNotice({
        type: "success",
        message: "Supporting document securely attached to consignment.",
      });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Document upload failed." });
    } finally {
      setBusyId(null);
    }
  };

  const handleValuationDecision = async (
    valuationId: string,
    decision: "accepted" | "declined" | "clarification_requested"
  ) => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setBusyId(valuationId);
      setNotice(null);
      const res = await darbaarApi.valuations.respond(
        valuationId,
        {
          decision,
          note: decisionNoteByValId[valuationId]?.trim() || undefined,
        },
        token
      );
      await loadDashboardData();
      setNotice({
        type: "success",
        message: res.message || `Valuation proposal ${decision.replace("_", " ")}.`,
      });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to record decision." });
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenDocument = async (docId: string) => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setBusyId(docId);
      setNotice(null);
      const res = await darbaarApi.documents.getAccessUrl(docId, token);
      if (res.accessUrl) {
        window.open(res.accessUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to open private document." });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setBusyId(docId);
      setNotice(null);
      await darbaarApi.documents.remove(docId, token);
      await loadDashboardData();
      setNotice({ type: "success", message: "Private document deleted." });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to delete document." });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setSavingProfile(true);
      setNotice(null);
      await darbaarApi.auth.updateMe(
        {
          fullName: profileFullName.trim(),
          phone: profilePhone.trim(),
          country: profileCountry.trim(),
          preferredCurrency: profileCurrency,
          preferredSalon: profileSalon,
        },
        token
      );
      await refreshCurrentUser();
      setNotice({ type: "success", message: "Account profile updated." });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to update profile." });
    } finally {
      setSavingProfile(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="w-full bg-[#F7F5F0] min-h-screen flex items-center justify-center p-6">
        <div className="bg-white p-8 border border-[#E5E5EA] text-center space-y-3 max-w-md">
          <RefreshCw className="w-7 h-7 text-[#A68A55] animate-spin mx-auto" />
          <p className="text-sm font-serif text-[#111111]">Opening DARBAAR Client Vault...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="w-full bg-[#F7F5F0] min-h-screen flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white p-8 sm:p-10 border border-[#E5E5EA] text-center space-y-5 max-w-lg shadow-md">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#263A31] text-[#C4AC79] flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#745B2D] font-semibold block">
              Private Client Vault
            </span>
            <h1 className="text-2xl font-serif text-[#111111]">Authentication Required</h1>
            <p className="text-xs text-[#686868] leading-relaxed">
              Sign in to access your saved collection, private enquiries, consignment submissions,
              preliminary valuation proposals, and confidential documents.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/login?redirect=/dashboard"
              className="flex-1 min-h-[44px] inline-flex items-center justify-center px-5 py-3 text-xs uppercase tracking-[0.18em] bg-[#263A31] text-white hover:bg-[#1B2A23]"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="flex-1 min-h-[44px] inline-flex items-center justify-center px-5 py-3 text-xs uppercase tracking-[0.18em] bg-white border border-[#E5E5EA] text-[#111111] hover:bg-[#F7F5F0]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const accountRef = currentUser.id
    ? `DARBAAR-PVT-${String(currentUser.id).slice(-4).toUpperCase()}`
    : "DARBAAR-PVT";

  return (
    <div className="w-full bg-[#F7F5F0] min-h-screen pb-24">
      {/* Top Client Profile Header Bar */}
      <div className="bg-[#263A31] text-white border-b border-[#1B2A23] py-8 sm:py-10">
        <div className="darbaar-container flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.2em] text-[#C4AC79]">
              <Shield className="w-3.5 h-3.5 flex-shrink-0" />
              <span>DARBAAR Private Client Vault</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif text-white">
              Client Portfolio, Consignments &amp; Documents
            </h1>
            <p className="text-xs text-[#EAE5DC]/80 font-light">
              Principal: <span className="text-white font-medium">{currentUser.fullName}</span> •
              Reference: <span className="font-mono text-[#C4AC79]">{accountRef}</span> • Role:{" "}
              <span className="uppercase font-mono text-[#C4AC79]">{currentUser.role}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              href="/sell#consign-form"
              className="min-h-[44px] inline-flex items-center justify-center space-x-2 px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium text-[#111111] bg-[#C4AC79] hover:bg-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Consign an Asset</span>
            </Link>
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium text-white border border-[#C4AC79]/50 hover:bg-[#1B2A23] transition-colors"
            >
              Private Advisory
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-[#E5E5EA]">
        <div className="darbaar-container flex flex-wrap items-center gap-x-5 sm:gap-x-7 gap-y-1 text-[11px] uppercase tracking-[0.14em]">
          {[
            { id: "overview", label: "Overview" },
            { id: "collection", label: `My Collection (${collectionData.assets.length})` },
            { id: "enquiries", label: `My Enquiries (${enquiries.length})` },
            { id: "consignments", label: `My Consignments (${consignments.length})` },
            { id: "documents", label: `Documents (${documents.length})` },
            { id: "profile", label: "Profile" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as DashboardTab)}
              className={`min-h-[44px] py-3.5 border-b-2 font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "border-[#263A31] text-[#263A31]"
                  : "border-transparent text-[#686868] hover:text-[#111111]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="darbaar-container pt-8 space-y-6">
        {notice && (
          <div
            role="status"
            className={`p-4 border text-xs flex items-center gap-2.5 ${
              notice.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
            )}
            <span>{notice.message}</span>
          </div>
        )}

        {loadError && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-900 text-xs flex items-center justify-between gap-3">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={loadDashboardData}
              className="px-3 py-1.5 bg-white border border-red-300 text-red-800 uppercase tracking-wider text-[10px]"
            >
              Retry
            </button>
          </div>
        )}

        {loadingData ? (
          <div className="bg-white border border-[#E5E5EA] p-10 text-center text-xs text-[#686868]">
            Loading your private records...
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white p-5 border border-[#E5E5EA] space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#686868] block">
                      Collection Value ({currency})
                    </span>
                    <p className="text-2xl font-serif text-[#263A31]">
                      {formatAmount(collectionData.totalEstimatedValueUSD)}
                    </p>
                    <span className="text-[11px] text-[#686868] block">
                      Genuine saved assets only
                    </span>
                  </div>

                  <div className="bg-white p-5 border border-[#E5E5EA] space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#686868] block">
                      Saved Assets
                    </span>
                    <p className="text-2xl font-serif text-[#111111]">
                      {collectionData.assets.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("collection")}
                      className="text-[11px] text-[#745B2D] hover:underline"
                    >
                      Open Collection →
                    </button>
                  </div>

                  <div className="bg-white p-5 border border-[#E5E5EA] space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#686868] block">
                      Active Enquiries
                    </span>
                    <p className="text-2xl font-serif text-[#111111]">{activeEnquiriesCount}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("enquiries")}
                      className="text-[11px] text-[#745B2D] hover:underline"
                    >
                      View Enquiries →
                    </button>
                  </div>

                  <div className="bg-white p-5 border border-[#E5E5EA] space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#686868] block">
                      Active Consignments
                    </span>
                    <p className="text-2xl font-serif text-[#111111]">{activeConsignmentsCount}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("consignments")}
                      className="text-[11px] text-[#745B2D] hover:underline"
                    >
                      Track Submissions →
                    </button>
                  </div>

                  <div className="bg-white p-5 border border-[#E5E5EA] space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#686868] block">
                      Pending Valuations
                    </span>
                    <p className="text-2xl font-serif text-[#111111]">{pendingProposalsCount}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("consignments")}
                      className="text-[11px] text-[#745B2D] hover:underline"
                    >
                      Review Proposals →
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-[#E5E5EA] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-serif text-[#111111]">Recent Consignments</h2>
                      <Link
                        href="/sell#consign-form"
                        className="text-[11px] uppercase tracking-wider text-[#263A31] underline"
                      >
                        + Submit Asset
                      </Link>
                    </div>
                    {consignments.length === 0 ? (
                      <p className="text-xs text-[#686868]">
                        No consignments submitted yet. Use Consign an Asset to lodge a property for
                        preliminary review.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {consignments.slice(0, 3).map((c) => (
                          <div
                            key={c._id}
                            className="p-3.5 bg-[#F7F5F0] border border-[#E5E5EA] flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <span className="text-[10px] font-mono text-[#745B2D] block">
                                {c.referenceNumber}
                              </span>
                              <p className="text-sm font-serif text-[#111111] truncate">
                                {c.assetTitle}
                              </p>
                            </div>
                            <span className="px-2.5 py-1 bg-white border border-[#E5E5EA] text-[10px] uppercase tracking-wider text-[#263A31] flex-shrink-0">
                              {c.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-[#E5E5EA] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-serif text-[#111111]">Recent Enquiries</h2>
                      <Link
                        href="/marketplace"
                        className="text-[11px] uppercase tracking-wider text-[#263A31] underline"
                      >
                        Explore Catalogue
                      </Link>
                    </div>
                    {enquiries.length === 0 ? (
                      <p className="text-xs text-[#686868]">
                        No enquiries submitted under your account yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {enquiries.slice(0, 3).map((enq) => (
                          <div
                            key={enq._id}
                            className="p-3.5 bg-[#F7F5F0] border border-[#E5E5EA] flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <span className="text-[10px] font-mono text-[#745B2D] block">
                                #{String(enq._id).slice(-8).toUpperCase()} • {enq.inquiryType}
                              </span>
                              <p className="text-sm font-serif text-[#111111] truncate">
                                {enq.assetTitle || "General Advisory Inquiry"}
                              </p>
                            </div>
                            <span className="px-2.5 py-1 bg-white border border-[#E5E5EA] text-[10px] uppercase tracking-wider text-[#263A31] flex-shrink-0">
                              {enq.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* MY COLLECTION TAB */}
            {activeTab === "collection" && (
              <div className="bg-white border border-[#E5E5EA] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E5EA] pb-4">
                  <div>
                    <h2 className="text-xl font-serif text-[#111111]">Saved Collection</h2>
                    <p className="text-xs text-[#686868]">
                      Demonstration listings are excluded from genuine portfolio valuations.
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] uppercase tracking-wider text-[#686868] block">
                      Estimated Collection Value ({currency})
                    </span>
                    <span className="text-lg font-serif font-semibold text-[#263A31]">
                      {formatAmount(collectionData.totalEstimatedValueUSD)}
                    </span>
                  </div>
                </div>

                {collectionData.assets.length === 0 ? (
                  <div className="py-12 text-center space-y-3 bg-[#F7F5F0] border border-[#E5E5EA] p-6">
                    <Sparkles className="w-7 h-7 text-[#A68A55] mx-auto" />
                    <h3 className="text-base font-serif text-[#111111]">No Saved Genuine Assets</h3>
                    <p className="text-xs text-[#686868] max-w-md mx-auto">
                      Save verified or genuine listings from the marketplace to track them here.
                    </p>
                    <Link
                      href="/marketplace"
                      className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-xs uppercase tracking-wider bg-[#263A31] text-white"
                    >
                      Browse Marketplace
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {collectionData.assets.map((asset: any) => {
                      const verification = resolveVerificationDisplay(asset);
                      return (
                        <div
                          key={asset._id}
                          className="border border-[#E5E5EA] bg-[#F7F5F0] flex flex-col justify-between overflow-hidden"
                        >
                          <div className="relative h-48 w-full bg-[#1B2A23]">
                            <LuxuryImage
                              src={asset.image || "/images/editorial/udaipur-palace.jpg"}
                              alt={asset.title}
                              fallbackTitle={asset.title}
                              categoryLabel={asset.categoryLabel || asset.category}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, 33vw"
                            />
                          </div>
                          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                            <div className="space-y-1">
                              <span className="text-[10px] font-mono text-[#745B2D]">
                                {asset.referenceNumber}
                              </span>
                              <h3 className="text-base font-serif text-[#111111]">{asset.title}</h3>
                              <p className="text-xs text-[#686868]">{asset.makerOrArtist}</p>
                              <p className="text-[11px] text-[#263A31] font-medium">
                                {verification.label}
                              </p>
                              <p className="text-xs font-serif font-semibold text-[#111111] pt-1">
                                {formatRange(asset.valuationMinUSD || 0, asset.valuationMaxUSD || 0)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 pt-3 border-t border-[#E5E5EA]">
                              <Link
                                href={`/asset/${asset.slug || asset._id}`}
                                className="flex-1 min-h-[44px] inline-flex items-center justify-center text-[11px] uppercase tracking-wider bg-[#263A31] text-white hover:bg-[#1B2A23]"
                              >
                                View Asset
                              </Link>
                              <button
                                type="button"
                                disabled={busyId === asset._id}
                                onClick={() => handleRemoveSaved(asset._id)}
                                className="min-h-[44px] px-3 text-[11px] uppercase tracking-wider bg-white border border-[#E5E5EA] text-red-700 hover:bg-red-50"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* MY ENQUIRIES TAB */}
            {activeTab === "enquiries" && (
              <div className="bg-white border border-[#E5E5EA] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5EA] pb-4 gap-3">
                  <div>
                    <h2 className="text-xl font-serif text-[#111111]">My Enquiries</h2>
                    <p className="text-xs text-[#686868]">
                      Enquiry submissions and status updates belonging strictly to your account.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openInquiryModal()}
                    className="min-h-[44px] px-5 py-2.5 text-xs uppercase tracking-wider bg-[#263A31] text-white"
                  >
                    + New Enquiry
                  </button>
                </div>

                {enquiries.length === 0 ? (
                  <div className="py-12 text-center space-y-2 bg-[#F7F5F0] border border-[#E5E5EA] p-6">
                    <Inbox className="w-8 h-8 text-[#A68A55] mx-auto" />
                    <h3 className="text-base font-serif text-[#111111]">No Enquiries Recorded</h3>
                    <p className="text-xs text-[#686868]">
                      Private enquiries submitted from asset pages or advisory forms will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {enquiries.map((m) => (
                      <div
                        key={m._id}
                        className="p-4 sm:p-5 bg-[#F7F5F0] border border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#745B2D]">
                            <span>REF #{String(m._id).slice(-8).toUpperCase()}</span>
                            <span>•</span>
                            <span>{m.inquiryType}</span>
                            <span>•</span>
                            <span>
                              {new Date(m.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <h3 className="text-base font-serif text-[#111111]">
                            {m.assetTitle || "Private Advisory Inquiry"}
                          </h3>
                          {m.message && (
                            <p className="text-xs text-[#5A5A5A] line-clamp-2">{m.message}</p>
                          )}
                          <p className="text-[11px] text-[#686868]">
                            Preferred City: {m.preferredSalon || "Unspecified"}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-white border border-[#E5E5EA] text-[#263A31] text-[10px] uppercase tracking-wider font-semibold self-start sm:self-center">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MY CONSIGNMENTS & VALUATIONS TAB */}
            {activeTab === "consignments" && (
              <div className="space-y-6">
                <div className="bg-white border border-[#E5E5EA] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5EA] pb-4 gap-3">
                    <div>
                      <h2 className="text-xl font-serif text-[#111111]">
                        My Consignments &amp; Valuation Proposals
                      </h2>
                      <p className="text-xs text-[#686868]">
                        Track lifecycle status, respond to documentation requests, and review preliminary valuation proposals.
                      </p>
                    </div>
                    <Link
                      href="/sell#consign-form"
                      className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-xs uppercase tracking-wider bg-[#263A31] text-white"
                    >
                      + New Consignment
                    </Link>
                  </div>

                  {consignments.length === 0 ? (
                    <div className="py-12 text-center space-y-3 bg-[#F7F5F0] border border-[#E5E5EA] p-6">
                      <Clock className="w-8 h-8 text-[#A68A55] mx-auto" />
                      <h3 className="text-base font-serif text-[#111111]">No Consignments Yet</h3>
                      <p className="text-xs text-[#686868] max-w-md mx-auto">
                        Submit an asset for preliminary review or save a draft on our Consignment page.
                      </p>
                      <Link
                        href="/sell#consign-form"
                        className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-xs uppercase tracking-wider bg-[#263A31] text-white"
                      >
                        Start Consignment Intake
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {consignments.map((c) => {
                        const isExpanded = expandedConsignmentId === c._id;
                        const linkedVal =
                          c.linkedValuationId && typeof c.linkedValuationId === "object"
                            ? c.linkedValuationId
                            : valuations.find(
                                (v) =>
                                  v.consignmentId &&
                                  (v.consignmentId._id === c._id || v.consignmentId === c._id)
                              );
                        const openDocRequests = (c.documentationRequests || []).filter(
                          (d: any) => d.status === "open"
                        );
                        const canWithdraw = ![
                          "Sold",
                          "Closed",
                          "Rejected",
                          "Withdrawn",
                        ].includes(c.status);

                        return (
                          <div
                            key={c._id}
                            className="border border-[#E5E5EA] bg-[#F7F5F0] p-5 sm:p-6 space-y-4"
                          >
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#745B2D]">
                                  <span>{c.referenceNumber}</span>
                                  <span>•</span>
                                  <span className="uppercase">{c.category}</span>
                                  <span>•</span>
                                  <span>{c.makerOrArtist}</span>
                                </div>
                                <h3 className="text-lg font-serif text-[#111111]">{c.assetTitle}</h3>
                                <p className="text-xs text-[#5A5A5A]">
                                  Seller Estimate:{" "}
                                  <strong>
                                    {c.sellerEstimatedValue?.currency}{" "}
                                    {Number(c.sellerEstimatedValue?.amount || 0).toLocaleString(
                                      "en-US"
                                    )}
                                  </strong>{" "}
                                  <span className="text-[#686868]">
                                    (Seller-submitted only; not an approved valuation)
                                  </span>
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-3 py-1 bg-white border border-[#E5E5EA] text-[#263A31] text-[10px] uppercase tracking-wider font-semibold">
                                  {c.status}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedConsignmentId(isExpanded ? null : c._id)
                                  }
                                  className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1 bg-white border border-[#E5E5EA] text-[10px] uppercase tracking-wider text-[#111111]"
                                >
                                  <span>{isExpanded ? "Hide Details" : "History & Details"}</span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform ${
                                      isExpanded ? "rotate-180" : ""
                                    }`}
                                  />
                                </button>
                              </div>
                            </div>

                            {/* Documentation Request Banner */}
                            {openDocRequests.length > 0 && (
                              <div className="p-4 bg-amber-50 border border-amber-200 space-y-3 text-xs text-amber-950">
                                <p className="font-semibold uppercase tracking-wider text-[10px] text-amber-800">
                                  Additional Documentation Requested
                                </p>
                                {openDocRequests.map((dr: any, idx: number) => (
                                  <p key={idx} className="leading-relaxed">
                                    • {dr.message}
                                  </p>
                                ))}
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                  <label className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 bg-[#263A31] text-white text-[11px] uppercase tracking-wider cursor-pointer">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>Upload Requested File</span>
                                    <input
                                      type="file"
                                      accept="application/pdf,image/jpeg,image/png,image/webp"
                                      disabled={busyId === c._id}
                                      onChange={(e) =>
                                        handleUploadSupportingForConsignment(e, c._id)
                                      }
                                      className="hidden"
                                    />
                                  </label>
                                  {c.status === "Documentation Required" && (
                                    <button
                                      type="button"
                                      disabled={busyId === c._id}
                                      onClick={() => handleResubmitForReview(c._id)}
                                      className="min-h-[40px] px-4 py-2 bg-white border border-[#263A31] text-[#263A31] text-[11px] uppercase tracking-wider font-medium"
                                    >
                                      Resubmit for Review
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Preliminary Valuation Proposal Box */}
                            {linkedVal && (
                              <div className="p-4 sm:p-5 bg-white border border-[#A68A55]/50 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <span className="text-[10px] uppercase tracking-wider text-[#745B2D] font-semibold block">
                                      Preliminary Valuation Proposal (Illustrative Only)
                                    </span>
                                    <p className="text-lg font-serif text-[#263A31] font-semibold">
                                      {linkedVal.indicativeRange?.currency}{" "}
                                      {Number(linkedVal.indicativeRange?.min || 0).toLocaleString(
                                        "en-US"
                                      )}{" "}
                                      –{" "}
                                      {Number(linkedVal.indicativeRange?.max || 0).toLocaleString(
                                        "en-US"
                                      )}
                                    </p>
                                  </div>
                                  <span className="px-2.5 py-1 bg-[#F7F5F0] border border-[#E5E5EA] text-[10px] uppercase tracking-wider font-semibold text-[#111111]">
                                    Decision: {linkedVal.sellerDecision?.replace("_", " ")}
                                  </span>
                                </div>

                                <p className="text-xs text-[#5A5A5A]">
                                  <strong>Methodology:</strong> {linkedVal.methodology} •{" "}
                                  <strong>Specialist Assessment:</strong>{" "}
                                  {linkedVal.specialistAssessmentStatus}
                                </p>
                                {linkedVal.notes && (
                                  <p className="text-xs text-[#686868] italic">{linkedVal.notes}</p>
                                )}
                                <p className="text-[11px] text-[#686868]">
                                  {linkedVal.disclaimer ||
                                    "Preliminary estimate only; never a guaranteed selling price."}
                                </p>

                                <div className="pt-2 border-t border-[#E5E5EA] space-y-3">
                                  <input
                                    type="text"
                                    placeholder="Optional note for your advisor..."
                                    value={decisionNoteByValId[linkedVal._id] || ""}
                                    onChange={(e) =>
                                      setDecisionNoteByValId((prev) => ({
                                        ...prev,
                                        [linkedVal._id]: e.target.value,
                                      }))
                                    }
                                    className="w-full min-h-[40px] px-3 py-2 bg-[#F7F5F0] border border-[#E5E5EA] text-xs"
                                  />
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      disabled={busyId === linkedVal._id}
                                      onClick={() =>
                                        handleValuationDecision(linkedVal._id, "accepted")
                                      }
                                      className="min-h-[40px] px-4 py-2 bg-[#263A31] text-white text-[10px] uppercase tracking-wider hover:bg-[#1B2A23]"
                                    >
                                      Accept Proposal
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === linkedVal._id}
                                      onClick={() =>
                                        handleValuationDecision(
                                          linkedVal._id,
                                          "clarification_requested"
                                        )
                                      }
                                      className="min-h-[40px] px-4 py-2 bg-white border border-[#263A31] text-[#263A31] text-[10px] uppercase tracking-wider"
                                    >
                                      Request Clarification
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === linkedVal._id}
                                      onClick={() =>
                                        handleValuationDecision(linkedVal._id, "declined")
                                      }
                                      className="min-h-[40px] px-4 py-2 bg-white border border-red-300 text-red-700 text-[10px] uppercase tracking-wider hover:bg-red-50"
                                    >
                                      Decline Proposal
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Draft Submit & Withdraw Controls */}
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              {c.status === "Draft" && (
                                <button
                                  type="button"
                                  disabled={busyId === c._id}
                                  onClick={() => handleSubmitDraft(c._id)}
                                  className="min-h-[40px] px-4 py-2 bg-[#263A31] text-white text-[11px] uppercase tracking-wider font-medium"
                                >
                                  Submit Draft
                                </button>
                              )}
                              {canWithdraw && (
                                <div className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="text"
                                    placeholder="Optional withdrawal reason..."
                                    value={withdrawReasonByConId[c._id] || ""}
                                    onChange={(e) =>
                                      setWithdrawReasonByConId((prev) => ({
                                        ...prev,
                                        [c._id]: e.target.value,
                                      }))
                                    }
                                    className="min-h-[40px] px-3 py-1.5 bg-white border border-[#E5E5EA] text-xs"
                                  />
                                  <button
                                    type="button"
                                    disabled={busyId === c._id}
                                    onClick={() => handleWithdrawConsignment(c._id)}
                                    className="min-h-[40px] px-4 py-2 bg-white border border-red-300 text-red-700 text-[11px] uppercase tracking-wider hover:bg-red-50"
                                  >
                                    Withdraw
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Expanded Status History */}
                            {isExpanded && (
                              <div className="pt-4 border-t border-[#E5E5EA] space-y-4">
                                <p className="text-xs text-[#5A5A5A] leading-relaxed">
                                  <strong>Description:</strong> {c.description}
                                </p>
                                <p className="text-xs text-[#5A5A5A] leading-relaxed">
                                  <strong>Condition:</strong> {c.condition} •{" "}
                                  <strong>Provenance:</strong> {c.provenanceSummary}
                                </p>

                                <div className="space-y-2">
                                  <h4 className="text-[10px] uppercase tracking-wider text-[#745B2D] font-semibold">
                                    Lifecycle Status History
                                  </h4>
                                  <div className="space-y-2">
                                    {(c.statusHistory || []).map((entry: any, idx: number) => (
                                      <div
                                        key={idx}
                                        className="p-3 bg-white border border-[#E5E5EA] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                      >
                                        <div>
                                          <span className="font-semibold text-[#111111]">
                                            {entry.previousStatus
                                              ? `${entry.previousStatus} → ${entry.newStatus}`
                                              : entry.newStatus}
                                          </span>
                                          {entry.note && (
                                            <p className="text-[#5A5A5A] mt-0.5">{entry.note}</p>
                                          )}
                                        </div>
                                        <span className="text-[10px] font-mono text-[#686868]">
                                          {entry.actorRole} •{" "}
                                          {new Date(entry.timestamp).toLocaleString()}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* DOCUMENTS TAB */}
            {activeTab === "documents" && (
              <div className="bg-white border border-[#E5E5EA] p-6 sm:p-8 space-y-6">
                <div className="border-b border-[#E5E5EA] pb-4 space-y-1">
                  <h2 className="text-xl font-serif text-[#111111]">Private Documents</h2>
                  <p className="text-xs text-[#686868]">
                    Files are stored privately and opened via short-lived (120-second) signed URLs. Every access is audited.
                  </p>
                </div>

                {documents.length === 0 ? (
                  <div className="py-12 text-center space-y-3 bg-[#F7F5F0] border border-[#E5E5EA] p-6">
                    <FileText className="w-8 h-8 text-[#A68A55] mx-auto" />
                    <h3 className="text-base font-serif text-[#111111]">No Private Documents</h3>
                    <p className="text-xs text-[#686868] max-w-md mx-auto">
                      Ownership papers, invoices, provenance records, and consignment photographs you upload appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <span className="text-[10px] uppercase tracking-wider text-[#745B2D] font-semibold block">
                            {String(doc.documentType || "").replace("_", " ")} •{" "}
                            {doc.extension?.toUpperCase()} •{" "}
                            {Math.max(1, Math.round((doc.sizeBytes || 0) / 1024))} KB
                          </span>
                          <p className="text-sm font-mono text-[#111111] truncate">
                            {doc.originalFilename}
                          </p>
                          <p className="text-[11px] text-[#686868]">
                            Uploaded {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            disabled={busyId === doc.id}
                            onClick={() => handleOpenDocument(doc.id)}
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 bg-[#263A31] text-white text-[11px] uppercase tracking-wider"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Open Secure Link</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === doc.id}
                            onClick={() => handleDeleteDocument(doc.id)}
                            aria-label={`Delete ${doc.originalFilename}`}
                            className="min-h-[40px] px-3 py-2 bg-white border border-red-200 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="bg-white border border-[#E5E5EA] p-6 sm:p-8 max-w-2xl space-y-6">
                <div className="flex items-center gap-3 border-b border-[#E5E5EA] pb-4">
                  <div className="w-10 h-10 rounded-full bg-[#F7F5F0] border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-serif text-[#111111]">Account Profile</h2>
                    <p className="text-xs text-[#686868]">
                      Role and KYC accreditation are governed strictly by DARBAAR administration.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F7F5F0] border border-[#E5E5EA] text-xs">
                  <div>
                    <span className="text-[#686868] block">Registered Email</span>
                    <span className="font-mono text-[#111111]">{currentUser.email}</span>
                  </div>
                  <div>
                    <span className="text-[#686868] block">Account Role &amp; Accreditation</span>
                    <span className="uppercase font-mono text-[#263A31] font-semibold">
                      {currentUser.role} •{" "}
                      {currentUser.isKycVerified ? "KYC Verified" : "Standard Access"}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="prof-name" className="block text-xs font-medium text-[#111111]">
                      Full Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={profileFullName}
                      onChange={(e) => setProfileFullName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="prof-phone" className="block text-xs font-medium text-[#111111]">
                        Phone
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="prof-country" className="block text-xs font-medium text-[#111111]">
                        Country
                      </label>
                      <input
                        id="prof-country"
                        type="text"
                        value={profileCountry}
                        onChange={(e) => setProfileCountry(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="prof-curr" className="block text-xs font-medium text-[#111111]">
                        Preferred Currency
                      </label>
                      <select
                        id="prof-curr"
                        value={profileCurrency}
                        onChange={(e) => setProfileCurrency(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm"
                      >
                        {["USD", "INR", "GBP", "EUR", "CHF", "AED", "SGD", "HKD"].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="prof-city" className="block text-xs font-medium text-[#111111]">
                        Preferred City
                      </label>
                      <select
                        id="prof-city"
                        value={profileSalon}
                        onChange={(e) => setProfileSalon(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm"
                      >
                        {["Geneva", "London", "New York", "Singapore", "Mumbai", "Dubai"].map(
                          (city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="min-h-[44px] px-6 py-2.5 bg-[#263A31] text-white text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#1B2A23] disabled:opacity-50"
                  >
                    {savingProfile ? "Saving..." : "Save Profile Changes"}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
