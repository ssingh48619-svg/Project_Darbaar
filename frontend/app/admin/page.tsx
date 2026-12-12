"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldAlert,
  Package,
  Users,
  MessageSquare,
  FileCheck,
  TrendingUp,
  Activity,
  Plus,
  CheckCircle,
  XCircle,
  Search,
  ExternalLink,
  Shield,
  Eye,
  ShieldCheck,
  UserCheck,
  UserX,
  Award,
  AlertCircle,
  RefreshCw,
  Lock,
  Unlock,
  LogOut,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { darbaarApi } from "@/lib/api";
import { CreateAssetModal } from "@/components/admin/CreateAssetModal";
import { ConsignmentOperationsPanel } from "@/components/admin/ConsignmentOperationsPanel";
import { resolveVerificationDisplay } from "@/lib/disclosures";

export default function AdminDashboardPage() {
  const {
    assets,
    refreshAssets,
    openSpecimenModal,
    formatRange,
    formatAmount,
    currency,
    currentUser,
    loadingAuth,
    logoutUser,
  } = useDarbaar();
  const [activeSection, setActiveSection] = useState<
    "overview" | "consignments" | "assets" | "permissions" | "enquiries" | "verification" | "audit"
  >("overview");
  const [liveStats, setLiveStats] = useState<any>(null);
  const [auditLogsList, setAuditLogsList] = useState<any[]>([]);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [enquiriesList, setEnquiriesList] = useState<any[]>([]);
  const [updatingEnquiryId, setUpdatingEnquiryId] = useState<string | null>(null);
  const [enquiryNotesById, setEnquiryNotesById] = useState<Record<string, string>>({});

  // Asset Inline Editor State
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [editAssetForm, setEditAssetForm] = useState({
    title: "",
    conditionSummary: "",
    provenanceSummary: "",
    valuationMinUSD: "",
    valuationMaxUSD: "",
    verificationStatus: "Seller Documentation",
  });
  const [savingAssetEdit, setSavingAssetEdit] = useState(false);

  // Audit Log Filters (Admin Only)
  const [auditFilters, setAuditFilters] = useState({
    actor: "",
    action: "",
    entityType: "",
    startDate: "",
    endDate: "",
  });
  const [loadingAuditLogs, setLoadingAuditLogs] = useState(false);

  // Curator Permissions State
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [actionNotification, setActionNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fetchOverview = async () => {
    try {
      setLoadingOverview(true);
      setOverviewError("");
      const token = localStorage.getItem("darbaar_token") || "";
      if (!token) {
        setOverviewError("Authentication token unavailable. Please sign in again.");
        return;
      }

      const [overviewRes, enquiriesRes] = await Promise.all([
        darbaarApi.admin.getOverview(token),
        darbaarApi.enquiries.getAll(token),
      ]);

      if (overviewRes.success && overviewRes.stats) {
        setLiveStats(overviewRes.stats);
      }
      if (overviewRes.success && Array.isArray(overviewRes.recentAuditLogs)) {
        setAuditLogsList(overviewRes.recentAuditLogs);
      }
      if (enquiriesRes.success && Array.isArray(enquiriesRes.enquiries)) {
        setEnquiriesList(enquiriesRes.enquiries);
        const notesInit: Record<string, string> = {};
        for (const item of enquiriesRes.enquiries) {
          notesInit[item._id] = item.internalNotes || "";
        }
        setEnquiryNotesById(notesInit);
      }
    } catch (err: any) {
      setOverviewError(
        err?.message || "Unable to load live administrative telemetry from the backend."
      );
    } finally {
      setLoadingOverview(false);
    }
  };

  const fetchFilteredAuditLogs = async () => {
    try {
      setLoadingAuditLogs(true);
      const token = localStorage.getItem("darbaar_token") || "";
      if (!token) return;
      const res = await darbaarApi.admin.getAuditLogs(token, {
        limit: 50,
        actor: auditFilters.actor.trim() || undefined,
        action: auditFilters.action.trim() || undefined,
        entityType: auditFilters.entityType || undefined,
        startDate: auditFilters.startDate || undefined,
        endDate: auditFilters.endDate || undefined,
      });
      if (res.success && Array.isArray(res.auditLogs)) {
        setAuditLogsList(res.auditLogs);
      }
    } catch (err: any) {
      setActionNotification({
        type: "error",
        message: err?.message || "Unable to filter audit logs.",
      });
    } finally {
      setLoadingAuditLogs(false);
    }
  };

  const handleUpdateEnquiryStatus = async (
    enquiryId: string,
    newStatus: string,
    internalNotes?: string
  ) => {
    try {
      setUpdatingEnquiryId(enquiryId);
      setActionNotification(null);
      const token = localStorage.getItem("darbaar_token") || "";
      const res = await darbaarApi.enquiries.updateStatus(
        enquiryId,
        newStatus,
        token,
        internalNotes
      );
      if (res.success && res.enquiry) {
        setEnquiriesList((prev) =>
          prev.map((item) =>
            item._id === enquiryId
              ? {
                  ...item,
                  status: res.enquiry.status,
                  internalNotes: res.enquiry.internalNotes,
                }
              : item
          )
        );
        setActionNotification({
          type: "success",
          message: `Enquiry updated to ${res.enquiry.status}. ${
            res.notificationSent ? "(Client notified)" : ""
          }`.trim(),
        });
        fetchOverview();
      }
    } catch (err: any) {
      setActionNotification({
        type: "error",
        message: err?.message || "Failed to update enquiry status.",
      });
    } finally {
      setUpdatingEnquiryId(null);
    }
  };

  const handleStartEditAsset = (asset: any) => {
    setEditingAssetId(asset.id);
    setEditAssetForm({
      title: asset.title || "",
      conditionSummary: asset.conditionSummary || "",
      provenanceSummary: asset.provenanceSummary || "",
      valuationMinUSD: String(asset.valuationMinUSD ?? 0),
      valuationMaxUSD: String(asset.valuationMaxUSD ?? 0),
      verificationStatus: asset.verificationStatus || "Seller Documentation",
    });
  };

  const handleSaveAssetEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAssetId) return;
    const token = localStorage.getItem("darbaar_token") || "";
    try {
      setSavingAssetEdit(true);
      await darbaarApi.assets.update(
        editingAssetId,
        {
          title: editAssetForm.title.trim(),
          conditionSummary: editAssetForm.conditionSummary.trim(),
          provenanceSummary: editAssetForm.provenanceSummary.trim(),
          valuationMinUSD: Number(editAssetForm.valuationMinUSD),
          valuationMaxUSD: Number(editAssetForm.valuationMaxUSD),
          verificationStatus: editAssetForm.verificationStatus,
        },
        token
      );
      setEditingAssetId(null);
      await refreshAssets();
      fetchOverview();
      setActionNotification({ type: "success", message: "Asset record updated." });
    } catch (err: any) {
      setActionNotification({
        type: "error",
        message: err?.message || "Unable to update asset.",
      });
    } finally {
      setSavingAssetEdit(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const token = localStorage.getItem("darbaar_token") || "";
      if (token) {
        const res = await darbaarApi.admin.getUsers(token);
        if (res.success && Array.isArray(res.users)) {
          setUsersList(res.users);
        }
      }
    } catch (err: any) {
      console.warn("Could not load users:", err.message);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (!currentUser) return;
    fetchOverview();
    if (currentUser.role === "admin") {
      fetchUsers();
    }
  }, [currentUser?.role]);

  const handleUpdatePermission = async (
    userId: string,
    role: "client" | "dealer" | "advisor" | "admin",
    isKycVerified: boolean
  ) => {
    try {
      setUpdatingUserId(userId);
      setActionNotification(null);
      const token = localStorage.getItem("darbaar_token") || "";
      const res = await darbaarApi.admin.updateUserPermissions(userId, { role, isKycVerified }, token);

      if (res.success) {
        setActionNotification({
          type: "success",
          message: res.message || "Permissions updated successfully.",
        });
        await fetchUsers();
        fetchOverview();
      }
    } catch (err: any) {
      setActionNotification({
        type: "error",
        message: err.message || "Failed to update permissions.",
      });
    } finally {
      setUpdatingUserId(null);
      setTimeout(() => {
        setActionNotification(null);
      }, 5000);
    }
  };

  const genuineAssets = assets.filter((a) => !a.isDemonstration);

  const filteredUsers = usersList.filter((u) => {
    const q = userSearchTerm.toLowerCase();
    return (
      u.fullName?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  if (loadingAuth) {
    return (
      <div className="w-full bg-[#F7F5F0] min-h-screen flex items-center justify-center p-6">
        <div className="bg-white p-8 border border-[#E5E5EA] text-center space-y-4 max-w-md shadow-xs">
          <RefreshCw className="w-8 h-8 text-[#A68A55] animate-spin mx-auto" />
          <h2 className="text-lg font-serif text-[#111111]">Verifying Curatorial Credentials...</h2>
          <p className="text-xs text-[#686868]">Connecting to DARBAAR Administrative Console</p>
        </div>
      </div>
    );
  }

  // Security Gate 1: Unauthenticated Users
  if (!currentUser) {
    return (
      <div className="w-full bg-[#F7F5F0] min-h-screen flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white p-8 sm:p-10 border border-[#E5E5EA] text-center space-y-6 max-w-lg shadow-md rounded-xs">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#263A31] text-[#C4AC79] flex items-center justify-center shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
              Directorate Access Restricted
            </span>
            <h2 className="text-2xl font-serif text-[#111111]">
              Curatorial Administration Sign In Required
            </h2>
            <p className="text-xs text-[#686868] leading-relaxed">
              This private administration console is restricted to authorized administrators and approved staff.
              Please sign in with your credentials to continue.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/login?redirect=/admin"
              className="w-full py-3.5 bg-[#263A31] text-white hover:bg-[#1B2A23] font-medium text-xs uppercase tracking-[0.2em] transition-all shadow-md flex items-center justify-center space-x-2 block"
            >
              <span>Sign In to Directorate →</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Security Gate 2: Users without Admin or Advisor role
  if (currentUser.role !== "admin" && currentUser.role !== "advisor") {
    return (
      <div className="w-full bg-[#F7F5F0] min-h-screen flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white p-8 sm:p-10 border border-[#E5E5EA] text-center space-y-6 max-w-lg shadow-md rounded-xs">
          <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 text-[#A68A55] border border-amber-200 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
              Insufficient Clearances
            </span>
            <h2 className="text-2xl font-serif text-[#111111]">
              Authorized Curatorial Role Required
            </h2>
            <p className="text-xs text-[#686868] leading-relaxed">
              You are signed in as <strong className="text-[#111111]">{currentUser.email}</strong> (Role: <span className="uppercase font-mono text-[#A68A55]">{currentUser.role}</span>).
              This account does not possess curatorial administrative permissions. Please sign in with the Directorate Master Account or request accreditation.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                logoutUser();
                window.location.href = "/login?redirect=/admin";
              }}
              className="py-3 bg-[#263A31] text-white hover:bg-[#1B2A23] text-xs uppercase tracking-wider font-semibold transition-all"
            >
              Switch Account
            </button>
            <Link
              href="/marketplace"
              className="py-3 bg-white border border-[#E5E5EA] text-[#111111] hover:bg-[#F7F5F0] text-xs uppercase tracking-wider font-semibold transition-all block text-center"
            >
              View Gallery
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F7F5F0] min-h-screen pb-24">
      {/* Top Admin Bar */}
      <div className="bg-[#111111] text-white py-5 sm:py-6 px-4 sm:px-6 lg:px-8 border-b border-[#263A31]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></span>
            <h1 className="text-base sm:text-xl font-serif tracking-wider uppercase text-white">
              DARBAAR Administration & Curatorial Control
            </h1>
            <span className="text-[10px] uppercase tracking-widest text-[#A68A55] border border-[#A68A55]/40 px-2 py-0.5 whitespace-nowrap">
              {currentUser.role === "admin" ? "Superadmin Mode" : "Advisory Operations"}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-xs text-[#EAE5DC]/80 font-mono hidden md:inline">
              Logged in: <strong className="text-white">{currentUser.fullName}</strong> ({currentUser.email})
            </span>
            <button
              onClick={() => {
                logoutUser();
                window.location.href = "/login";
              }}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs text-[#EAE5DC] hover:text-white border border-[#EAE5DC]/30 hover:border-white transition-colors"
              title="Logout from Admin"
            >
              <LogOut className="w-3.5 h-3.5 text-[#C4AC79]" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub Navigation */}
      <div className="bg-white border-b border-[#E5E5EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center space-x-5 sm:space-x-8 overflow-x-auto text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.16em]">
          {[
            { id: "overview", label: "Executive Overview" },
            { id: "consignments", label: "Consignments & Valuations" },
            { id: "assets", label: "Asset Management" },
            ...(currentUser.role === "admin"
              ? [{ id: "permissions", label: "Curator Permissions & Consignors" }]
              : []),
            { id: "enquiries", label: "Enquiries & Advisory" },
            { id: "verification", label: "Specialist Reports" },
            ...(currentUser.role === "admin"
              ? [{ id: "audit", label: "Audit Logs & Security" }]
              : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveSection(tab.id as any);
                if (tab.id === "permissions" && currentUser.role === "admin") fetchUsers();
                if (tab.id === "audit" && currentUser.role === "admin") fetchFilteredAuditLogs();
              }}
              className={`py-4 border-b-2 font-medium whitespace-nowrap transition-colors ${
                activeSection === tab.id
                  ? "border-[#263A31] text-[#263A31]"
                  : "border-transparent text-[#686868] hover:text-[#111111]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Toast / Notification Banner */}
        {actionNotification && (
          <div
            className={`mb-6 p-4 rounded-sm border flex items-center space-x-3 text-xs transition-all ${
              actionNotification.type === "success"
                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                : "bg-red-50 border-red-300 text-red-900"
            }`}
          >
            {actionNotification.type === "success" ? (
              <CheckCircle className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
            )}
            <span className="font-medium">{actionNotification.message}</span>
          </div>
        )}

        {/* OVERVIEW SECTION */}
        {activeSection === "overview" && (
          <div className="space-y-8">
            {overviewError && (
              <div
                role="alert"
                className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
                  <span>{overviewError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => fetchOverview()}
                  className="px-3 py-1 bg-white border border-red-300 text-red-800 uppercase tracking-wider text-[10px] font-semibold"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 border border-[#E5E5EA] space-y-1">
                <span className="text-[10px] uppercase text-[#686868]">Active Curated Listings</span>
                <p className="text-2xl font-serif font-bold text-[#111111]">
                  {loadingOverview ? "Loading..." : liveStats ? liveStats.totalAssets : "Unavailable"}
                </p>
                <p className="text-[11px] text-emerald-700">Live MongoDB Catalogue Count</p>
              </div>

              <div className="bg-white p-6 border border-[#E5E5EA] space-y-1">
                <span className="text-[10px] uppercase text-[#686868]">Pending Inquiries</span>
                <p className="text-2xl font-serif font-bold text-[#A68A55]">
                  {loadingOverview
                    ? "Loading..."
                    : liveStats
                    ? `${liveStats.pendingEnquiries} Pending`
                    : "Unavailable"}
                </p>
                <p className="text-[11px] text-[#686868]">
                  {liveStats ? `${liveStats.totalEnquiries} Total Recorded` : "Awaiting Backend Connection"}
                </p>
              </div>

              <div className="bg-white p-6 border border-[#E5E5EA] space-y-1">
                <span className="text-[10px] uppercase text-[#686868]">Registered Collectors & Curators</span>
                <p className="text-2xl font-serif font-bold text-[#111111]">
                  {loadingOverview
                    ? "Loading..."
                    : liveStats
                    ? `${liveStats.totalUsers} Accounts`
                    : "Unavailable"}
                </p>
                <p className="text-[11px] text-[#686868]">Verified Database User Count</p>
              </div>

              <div className="bg-white p-6 border border-[#E5E5EA] space-y-1">
                <span className="text-[10px] uppercase text-[#686868]">Catalogued Midpoint Value ({currency})</span>
                <p className="text-xl font-serif font-bold text-[#263A31]">
                  {loadingOverview
                    ? "Loading..."
                    : liveStats?.assetsUnderManagementUSD !== undefined
                    ? formatAmount(liveStats.assetsUnderManagementUSD)
                    : "Unavailable"}
                </p>
                <p className="text-[11px] text-[#A68A55]">
                  {liveStats?.valuationBasis || "Midpoint of indicative USD valuation ranges"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-5 border border-[#E5E5EA] space-y-1">
                <span className="text-[10px] uppercase text-[#686868]">Consignment Submissions</span>
                <p className="text-2xl font-serif font-bold text-[#111111]">
                  {loadingOverview ? "..." : liveStats?.totalConsignments ?? 0}
                </p>
                <p className="text-[11px] text-[#745B2D]">
                  {liveStats ? `${liveStats.pendingConsignments ?? 0} Awaiting Action` : ""}
                </p>
              </div>
              <div className="bg-white p-5 border border-[#E5E5EA] space-y-1">
                <span className="text-[10px] uppercase text-[#686868]">Valuation Proposals</span>
                <p className="text-2xl font-serif font-bold text-[#111111]">
                  {loadingOverview ? "..." : liveStats?.totalValuations ?? 0}
                </p>
                <p className="text-[11px] text-[#686868]">Issued Preliminary Ranges</p>
              </div>
              <div className="bg-white p-5 border border-[#E5E5EA] space-y-1">
                <span className="text-[10px] uppercase text-[#686868]">Private Documents</span>
                <p className="text-2xl font-serif font-bold text-[#111111]">
                  {loadingOverview ? "..." : liveStats?.totalDocuments ?? 0}
                </p>
                <p className="text-[11px] text-[#686868]">Access-Controlled Records</p>
              </div>
            </div>

            {/* Curated Inventory Table */}
            <div className="bg-white border border-[#E5E5EA] p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-serif text-[#111111]">Curated Inventory Status</h3>
                  <p className="text-xs text-[#686868]">Live Catalogue from MongoDB Atlas Repository</p>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-4 py-2 text-xs uppercase tracking-wider font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C4AC79]" />
                  <span>Inscribe Specimen</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="bg-[#F7F5F0] text-[#686868] uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="p-3">Reference</th>
                      <th className="p-3">Title & Maison</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Valuation ({currency})</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5EA]">
                    {genuineAssets.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-[#686868] bg-[#F7F5F0]">
                          <p className="text-sm font-serif text-[#111111]">No Specimens Inscribed in Active Catalogue</p>
                          <p className="text-xs text-[#686868] mt-1">
                            Click &ldquo;Inscribe Specimen&rdquo; above to publish your first genuine asset to MongoDB Atlas.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      genuineAssets.map((asset) => (
                        <tr key={asset.id} className="hover:bg-[#F7F5F0]/50">
                          <td className="p-3 font-mono text-[#111111]">{asset.referenceNumber}</td>
                          <td className="p-3">
                            <p className="font-medium text-[#111111]">{asset.title}</p>
                            <span className="text-[#686868]">{asset.makerOrArtist} ({asset.year})</span>
                          </td>
                          <td className="p-3 uppercase text-[10px] text-[#A68A55]">{asset.categoryLabel}</td>
                          <td className="p-3 font-serif font-semibold text-[#263A31]">
                            {formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)}
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {asset.provenanceStatus}
                            </span>
                          </td>
                          <td className="p-3 text-right space-x-2">
                            <button
                              onClick={() => openSpecimenModal(asset)}
                              className="text-[10px] uppercase tracking-wider text-[#263A31] font-semibold hover:underline"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CONSIGNMENTS & VALUATIONS TAB */}
        {activeSection === "consignments" && (
          <ConsignmentOperationsPanel
            userRole={currentUser.role}
            onDataChanged={() => {
              fetchOverview();
              refreshAssets();
            }}
          />
        )}

        {/* ASSET MANAGEMENT TAB */}
        {activeSection === "assets" && (
          <div className="space-y-6">
            <div className="bg-white p-6 border border-[#E5E5EA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-[#111111]">Curatorial Specimen Registry</h2>
                <p className="text-xs text-[#686868] mt-1">
                  Manage catalogued works, documentation status, and asset images.
                  Publishing is restricted to authorized administrators, advisors, and approved consignors.
                </p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
              >
                <Plus className="w-4 h-4 text-[#C4AC79]" />
                <span>Publish New Specimen</span>
              </button>
            </div>

            {genuineAssets.length === 0 ? (
              <div className="bg-white border border-[#E5E5EA] p-12 text-center space-y-4">
                <Package className="w-10 h-10 text-[#A68A55] mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-serif text-[#111111]">Curatorial Specimen Registry is Clear</h3>
                  <p className="text-xs text-[#686868] max-w-md mx-auto leading-relaxed">
                    No genuine specimen records currently exist in the database. Use the button below to upload genuine high-resolution images, set valuation parameters, and publish real holdings.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center space-x-2 px-6 py-3 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                >
                  <Plus className="w-4 h-4 text-[#C4AC79]" />
                  <span>Publish First Genuine Asset</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {genuineAssets.map((asset) => (
                  <div key={asset.id} className="bg-white border border-[#E5E5EA] overflow-hidden flex flex-col group">
                    <div className="relative h-48 w-full bg-[#EAE5DC]">
                      <img
                        src={asset.image}
                        alt={asset.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 bg-black/70 text-white text-[9px] uppercase tracking-wider px-2 py-0.5">
                        {asset.categoryLabel}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">
                          {asset.makerOrArtist} • {asset.year}
                        </span>
                        <h3 className="text-base font-serif text-[#111111] font-normal mt-1 leading-snug line-clamp-2">
                          {asset.title}
                        </h3>
                        <p className="text-xs text-[#686868] mt-2 font-mono">
                          Ref: {asset.referenceNumber}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#E5E5EA] flex items-center justify-between text-xs">
                        <span className="font-serif font-semibold text-[#263A31]">
                          {formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleStartEditAsset(asset)}
                            className="text-[11px] uppercase tracking-wider text-[#263A31] font-semibold hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => openSpecimenModal(asset)}
                            className="text-[11px] uppercase tracking-wider text-[#A68A55] font-semibold hover:underline"
                          >
                            Scorecard →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {editingAssetId && (
              <form
                onSubmit={handleSaveAssetEdit}
                className="bg-white border border-[#A68A55] p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3">
                  <h3 className="text-lg font-serif text-[#111111]">Edit Permitted Asset Fields</h3>
                  <button
                    type="button"
                    onClick={() => setEditingAssetId(null)}
                    className="text-xs text-[#686868] hover:text-[#111111]"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-medium text-[#111111]">Title</label>
                    <input
                      type="text"
                      required
                      value={editAssetForm.title}
                      onChange={(e) =>
                        setEditAssetForm((f) => ({ ...f, title: e.target.value }))
                      }
                      className="w-full min-h-[40px] px-3 py-2 border border-[#E5E5EA]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-[#111111]">Verification Stage</label>
                    <select
                      value={editAssetForm.verificationStatus}
                      onChange={(e) =>
                        setEditAssetForm((f) => ({ ...f, verificationStatus: e.target.value }))
                      }
                      className="w-full min-h-[40px] px-3 py-2 border border-[#E5E5EA]"
                    >
                      {[
                        "Not Yet Established",
                        "Pending Verification",
                        "Seller Documentation",
                        "Preliminary Review",
                        "Third-Party Assessment",
                        "Independent Authentication",
                        "Verified Provenance",
                      ].map((vs) => (
                        <option key={vs} value={vs}>
                          {vs}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-[#111111]">Valuation Min (USD)</label>
                    <input
                      type="number"
                      min={0}
                      value={editAssetForm.valuationMinUSD}
                      onChange={(e) =>
                        setEditAssetForm((f) => ({ ...f, valuationMinUSD: e.target.value }))
                      }
                      className="w-full min-h-[40px] px-3 py-2 border border-[#E5E5EA]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-[#111111]">Valuation Max (USD)</label>
                    <input
                      type="number"
                      min={0}
                      value={editAssetForm.valuationMaxUSD}
                      onChange={(e) =>
                        setEditAssetForm((f) => ({ ...f, valuationMaxUSD: e.target.value }))
                      }
                      className="w-full min-h-[40px] px-3 py-2 border border-[#E5E5EA]"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <label className="font-medium text-[#111111]">Condition Summary</label>
                    <textarea
                      rows={2}
                      value={editAssetForm.conditionSummary}
                      onChange={(e) =>
                        setEditAssetForm((f) => ({ ...f, conditionSummary: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-[#E5E5EA]"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <label className="font-medium text-[#111111]">Provenance Summary</label>
                    <textarea
                      rows={2}
                      value={editAssetForm.provenanceSummary}
                      onChange={(e) =>
                        setEditAssetForm((f) => ({ ...f, provenanceSummary: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-[#E5E5EA]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingAssetEdit}
                  className="min-h-[42px] px-5 py-2 bg-[#263A31] text-white text-xs uppercase tracking-wider"
                >
                  {savingAssetEdit ? "Saving..." : "Save Asset Changes"}
                </button>
              </form>
            )}
          </div>
        )}

        {/* CURATOR PERMISSIONS & CONSIGNORS TAB (NEW) */}
        {activeSection === "permissions" && (
          <div className="bg-white border border-[#E5E5EA] p-4 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E5E5EA] pb-5">
              <div>
                <div className="flex items-center space-x-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#A68A55]" />
                  <h2 className="text-xl font-serif text-[#111111]">
                    Curatorial Accreditations & Consignor Permissions
                  </h2>
                </div>
                <p className="text-xs text-[#686868] mt-1 max-w-2xl leading-relaxed">
                  Only accredited personnel and consignors approved by the Curatorial Directorate can publish or
                  inscribe items into the catalogue. Grant or revoke publishing clearance for collectors below with a single click.
                </p>
              </div>

              <button
                onClick={fetchUsers}
                disabled={loadingUsers}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs text-[#263A31] border border-[#263A31]/30 hover:bg-[#F7F5F0] transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? "animate-spin" : ""}`} />
                <span>Refresh Registry</span>
              </button>
            </div>

            {/* Search Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center border border-[#E5E5EA] bg-white px-3 py-2 gap-2.5 w-full sm:flex-1 sm:max-w-md focus-within:border-[#A68A55] rounded-xs shadow-2xs">
                <Search className="w-4 h-4 text-[#686868] flex-shrink-0" />
                <input
                  type="text"
                  value={userSearchTerm}
                  onChange={(e) => setUserSearchTerm(e.target.value)}
                  placeholder="Search by principal name, email, or role..."
                  className="w-full bg-transparent text-xs text-[#111111] focus:outline-none placeholder:text-[#686868]/60 border-0 p-0 m-0"
                />
              </div>
              <span className="text-xs font-mono text-[#A68A55]">
                {filteredUsers.length} Principals Registered
              </span>
            </div>

            {/* Users / Curators Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="bg-[#F7F5F0] text-[#686868] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">Principal / Curator</th>
                    <th className="p-3">System Role</th>
                    <th className="p-3">KYC & Identity</th>
                    <th className="p-3">Publishing Rights</th>
                    <th className="p-3 text-right">Directorate Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5EA]">
                  {filteredUsers.map((user) => {
                    const hasPublishingRights =
                      user.role === "admin" ||
                      user.role === "advisor" ||
                      (user.role === "dealer" && user.isKycVerified);

                    const isUpdating = updatingUserId === user._id;

                    return (
                      <tr key={user._id} className="hover:bg-[#F7F5F0]/50 transition-colors">
                        <td className="p-3">
                          <p className="font-medium text-[#111111]">{user.fullName}</p>
                          <span className="text-[11px] text-[#686868] font-mono">{user.email}</span>
                          {user.preferredSalon && (
                            <span className="block text-[10px] text-[#A68A55]">Salon: {user.preferredSalon}</span>
                          )}
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-semibold ${
                              user.role === "admin"
                                ? "bg-purple-50 text-purple-800 border border-purple-200"
                                : user.role === "advisor"
                                ? "bg-blue-50 text-blue-800 border border-blue-200"
                                : user.role === "dealer"
                                ? "bg-amber-50 text-amber-800 border border-amber-200"
                                : "bg-gray-100 text-gray-700 border border-gray-200"
                            }`}
                          >
                            {user.role === "admin"
                              ? "Superadmin"
                              : user.role === "advisor"
                              ? "Senior Curator"
                              : user.role === "dealer"
                              ? "Consignor / Dealer"
                              : "Collector (Client)"}
                          </span>
                        </td>

                        <td className="p-3">
                          {user.isKycVerified ? (
                            <span className="inline-flex items-center space-x-1 text-emerald-800 font-medium text-[11px]">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Verified ✓</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-[#686868] text-[11px]">
                              <XCircle className="w-3.5 h-3.5 text-gray-400" />
                              <span>Pending KYC</span>
                            </span>
                          )}
                        </td>

                        <td className="p-3">
                          {hasPublishingRights ? (
                            <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-medium uppercase tracking-wider">
                              <Unlock className="w-3 h-3 text-emerald-700" />
                              <span>Active Clearance</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-medium uppercase tracking-wider">
                              <Lock className="w-3 h-3 text-amber-700" />
                              <span>Restricted (No Inscription)</span>
                            </span>
                          )}
                        </td>

                        <td className="p-3 text-right">
                          {user.role === "admin" ? (
                            <span className="text-[10px] text-[#686868] italic">Superadmin (All Privileges)</span>
                          ) : (
                            <div className="flex items-center justify-end space-x-2">
                              {!hasPublishingRights ? (
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleUpdatePermission(user._id, "dealer", true)}
                                  className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold bg-[#263A31] text-[#C4AC79] hover:bg-[#1B2A23] transition-colors rounded-xs disabled:opacity-50"
                                >
                                  {isUpdating ? "Granting..." : "Grant Publishing Clearance"}
                                </button>
                              ) : (
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleUpdatePermission(user._id, "client", false)}
                                  className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors rounded-xs disabled:opacity-50"
                                >
                                  {isUpdating ? "Revoking..." : "Revoke Clearance"}
                                </button>
                              )}

                              {user.role !== "advisor" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleUpdatePermission(user._id, "advisor", true)}
                                  className="px-2 py-1 text-[10px] uppercase tracking-wider font-medium text-[#263A31] hover:underline disabled:opacity-50"
                                  title="Promote to Curatorial Directorate Advisory"
                                >
                                  Accredit Curator
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {activeSection === "enquiries" && (
          <div className="bg-white border border-[#E5E5EA] p-4 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5EA] pb-4 gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-serif text-[#111111]">Private Inquiries & Advisory Intakes</h2>
                <p className="text-xs text-[#686868] mt-0.5">
                  Direct client enquiries submitted through DARBAAR advisory forms.
                </p>
              </div>
              <span className="text-xs font-mono text-[#A68A55] font-semibold">
                Total: {enquiriesList.length} Enquiries
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-[#F7F5F0] text-[#686868] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">Client</th>
                    <th className="p-3">Subject / Asset</th>
                    <th className="p-3">Preferred City</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5EA]">
                  {enquiriesList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[#686868] bg-[#F7F5F0]">
                        <p className="text-sm font-serif text-[#111111]">No Client Petitions Received Yet</p>
                        <p className="text-xs text-[#686868] mt-1">
                          Direct petitions submitted through website contact and acquisition forms will appear here in real time.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    enquiriesList.map((enq: any) => (
                      <tr key={enq._id} className="hover:bg-[#F7F5F0]/50">
                        <td className="p-3">
                          <p className="font-medium text-[#111111]">{enq.fullName}</p>
                          <span className="text-[10px] text-[#686868] block">{enq.email}</span>
                          {enq.phone && (
                            <span className="text-[10px] text-[#A68A55] block font-mono">{enq.phone}</span>
                          )}
                          {enq.message && (
                            <p className="text-[11px] text-[#686868] italic mt-1 line-clamp-2 max-w-xs">
                              &quot;{enq.message}&quot;
                            </p>
                          )}
                        </td>
                        <td className="p-3 font-medium text-[#111111]">{enq.assetTitle || "General Advisory Mandate"}</td>
                        <td className="p-3 uppercase text-[10px] text-[#A68A55]">{enq.preferredSalon || "Unspecified"}</td>
                        <td className="p-3 text-[11px] text-[#686868]">{enq.inquiryType}</td>
                        <td className="p-3">
                          <div className="space-y-1.5">
                            <select
                              aria-label={`Status for ${enq.fullName}`}
                              disabled={updatingEnquiryId === enq._id}
                              value={enq.status || "pending"}
                              onChange={(e) =>
                                handleUpdateEnquiryStatus(
                                  enq._id,
                                  e.target.value,
                                  enquiryNotesById[enq._id]
                                )
                              }
                              className="px-2 py-1 rounded text-[10px] font-medium uppercase tracking-wider bg-[#EAE5DC] text-[#263A31] border border-[#E5E5EA] disabled:opacity-50"
                            >
                              <option value="pending">pending</option>
                              <option value="under_review">under_review</option>
                              <option value="contacted">contacted</option>
                              <option value="scheduled">scheduled</option>
                              <option value="closed">closed</option>
                            </select>
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                placeholder="Internal note..."
                                value={enquiryNotesById[enq._id] ?? ""}
                                onChange={(e) =>
                                  setEnquiryNotesById((prev) => ({
                                    ...prev,
                                    [enq._id]: e.target.value,
                                  }))
                                }
                                className="px-2 py-1 text-[10px] bg-[#F7F5F0] border border-[#E5E5EA] w-36"
                              />
                              <button
                                type="button"
                                disabled={updatingEnquiryId === enq._id}
                                onClick={() =>
                                  handleUpdateEnquiryStatus(
                                    enq._id,
                                    enq.status || "pending",
                                    enquiryNotesById[enq._id]
                                  )
                                }
                                className="px-2 py-1 text-[10px] bg-white border border-[#E5E5EA] text-[#263A31]"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          <a
                            href={`mailto:${enq.email}?subject=DARBAAR Curatorial Follow-Up&body=Dear ${enq.fullName},%0D%0A%0D%0AThank you for contacting DARBAAR Private Advisory.`}
                            className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold bg-[#263A31] text-[#C4AC79] hover:bg-[#1B2A23] transition-colors rounded-xs inline-block"
                          >
                            Reply Email
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VERIFICATION & SCORECARDS TAB */}
        {activeSection === "verification" && (
          <div className="bg-white border border-[#E5E5EA] p-6 space-y-6">
            <div>
              <h2 className="text-xl font-serif text-[#111111]">Verification &amp; Condition Documentation</h2>
              <p className="text-xs text-[#686868] mt-0.5">
                Verification stages, seller-submitted notes, and independent specialist assessment records.
              </p>
            </div>

            {genuineAssets.length === 0 ? (
              <div className="bg-[#F7F5F0] border border-[#E5E5EA] p-8 text-center space-y-2">
                <FileCheck className="w-8 h-8 text-[#A68A55] mx-auto" />
                <h3 className="text-base font-serif text-[#111111]">No Documentation Records on File</h3>
                <p className="text-xs text-[#686868] max-w-md mx-auto">
                  When catalogued works are added, their documentation stage, condition notes, and external assessment records will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {genuineAssets.map((asset) => {
                  const verification = resolveVerificationDisplay(asset);
                  return (
                    <div key={asset.id} className="p-5 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3">
                      <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">
                        Reference: {asset.referenceNumber}
                      </span>
                      <h3 className="text-base font-serif text-[#111111]">
                        {asset.title} — Condition &amp; Documentation
                      </h3>
                      <p className="text-xs text-[#686868] leading-relaxed">
                        {asset.summary || asset.conditionSummary || "Condition assessment pending."}
                      </p>
                      <div className={`pt-2 text-[10px] uppercase tracking-wider font-medium flex items-center space-x-1.5 ${verification.isVerified ? "text-emerald-800" : "text-[#686868]"}`}>
                        {verification.isVerified && <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />}
                        <span>{verification.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* AUDIT LOGS TAB (ADMIN ONLY) */}
        {activeSection === "audit" && currentUser.role === "admin" && (
          <div className="bg-white border border-[#E5E5EA] p-4 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-serif text-[#111111]">System Audit Logs &amp; Security Telemetry</h2>
                <p className="text-xs text-[#686868] mt-0.5">
                  Immutable chronological event trail of curatorial actions, consignments, documents, and inquiries.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchFilteredAuditLogs}
                className="min-h-[38px] px-4 py-1.5 bg-[#263A31] text-white text-[11px] uppercase tracking-wider"
              >
                Apply Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <input
                type="text"
                placeholder="Actor email or name..."
                value={auditFilters.actor}
                onChange={(e) => setAuditFilters((f) => ({ ...f, actor: e.target.value }))}
                className="min-h-[38px] px-3 py-1.5 bg-[#F7F5F0] border border-[#E5E5EA]"
              />
              <input
                type="text"
                placeholder="Action (e.g. CONSIGNMENT)..."
                value={auditFilters.action}
                onChange={(e) => setAuditFilters((f) => ({ ...f, action: e.target.value }))}
                className="min-h-[38px] px-3 py-1.5 bg-[#F7F5F0] border border-[#E5E5EA]"
              />
              <select
                aria-label="Filter audit logs by entity"
                value={auditFilters.entityType}
                onChange={(e) => setAuditFilters((f) => ({ ...f, entityType: e.target.value }))}
                className="min-h-[38px] px-3 py-1.5 bg-[#F7F5F0] border border-[#E5E5EA]"
              >
                <option value="">All Entities</option>
                <option value="Consignment">Consignment</option>
                <option value="Valuation">Valuation</option>
                <option value="SecureDocument">SecureDocument</option>
                <option value="Asset">Asset</option>
                <option value="Enquiry">Enquiry</option>
                <option value="Collection">Collection</option>
                <option value="User">User</option>
              </select>
              <input
                type="date"
                aria-label="Start date"
                value={auditFilters.startDate}
                onChange={(e) => setAuditFilters((f) => ({ ...f, startDate: e.target.value }))}
                className="min-h-[38px] px-3 py-1.5 bg-[#F7F5F0] border border-[#E5E5EA]"
              />
              <input
                type="date"
                aria-label="End date"
                value={auditFilters.endDate}
                onChange={(e) => setAuditFilters((f) => ({ ...f, endDate: e.target.value }))}
                className="min-h-[38px] px-3 py-1.5 bg-[#F7F5F0] border border-[#E5E5EA]"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead className="bg-[#F7F5F0] text-[#686868] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Entity</th>
                    <th className="p-3">Actor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5EA] font-mono text-[11px]">
                  {loadingOverview || loadingAuditLogs ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-[#686868] font-sans">
                        Loading audit records from database...
                      </td>
                    </tr>
                  ) : overviewError ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-red-700 bg-red-50 font-sans">
                        {overviewError}
                      </td>
                    </tr>
                  ) : auditLogsList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-[#686868] bg-[#F7F5F0] font-sans">
                        No audit events have been recorded yet. Administrative actions, enquiries, and security updates appear here automatically.
                      </td>
                    </tr>
                  ) : (
                    auditLogsList.map((log: any) => (
                      <tr key={log._id} className="hover:bg-[#F7F5F0]/50">
                        <td className="p-3 text-[#686868]">
                          {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
                        </td>
                        <td className="p-3 font-semibold text-[#111111]">{log.action}</td>
                        <td className="p-3 text-[#A68A55]">
                          {log.entityType}
                          {log.entityId ? ` (${String(log.entityId).slice(-8)})` : ""}
                        </td>
                        <td className="p-3 text-[#263A31]">
                          {typeof log.userId === "object" && log.userId?.email
                            ? log.userId.email
                            : log.userId
                            ? String(log.userId).slice(-8)
                            : "Anonymous / Public"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Specimen Creation Modal */}
      <CreateAssetModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onAssetCreated={() => {
          refreshAssets();
          fetchOverview();
        }}
      />
    </div>
  );
}
