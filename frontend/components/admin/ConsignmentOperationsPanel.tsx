"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  FileText,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Scale,
  Send,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { darbaarApi } from "@/lib/api";

interface Props {
  userRole: string;
  onDataChanged?: () => void;
}

const ALL_STATUSES = [
  "all",
  "Draft",
  "Submitted",
  "Under Review",
  "Documentation Required",
  "Verification Pending",
  "Approved",
  "Listed",
  "Offer Received",
  "In Negotiation",
  "Sold",
  "Closed",
  "Rejected",
  "Withdrawn",
];

const NEXT_STATUS_OPTIONS: Record<string, string[]> = {
  Draft: ["Submitted", "Withdrawn"],
  Submitted: ["Under Review", "Documentation Required", "Rejected", "Withdrawn"],
  "Under Review": [
    "Documentation Required",
    "Verification Pending",
    "Approved",
    "Rejected",
    "Withdrawn",
  ],
  "Documentation Required": ["Under Review", "Verification Pending", "Rejected", "Withdrawn"],
  "Verification Pending": ["Documentation Required", "Approved", "Rejected", "Withdrawn"],
  Approved: ["Listed", "Rejected", "Withdrawn"],
  Listed: ["Offer Received", "Withdrawn"],
  "Offer Received": ["In Negotiation", "Listed", "Withdrawn"],
  "In Negotiation": ["Sold", "Offer Received", "Listed", "Withdrawn"],
  Sold: ["Closed"],
  Closed: [],
  Rejected: [],
  Withdrawn: [],
};

export function ConsignmentOperationsPanel({ userRole, onDataChanged }: Props) {
  const [consignments, setConsignments] = useState<any[]>([]);
  const [valuations, setValuations] = useState<any[]>([]);
  const [authorizedDocs, setAuthorizedDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Filters & Pagination
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Selected Consignment Detail & Operations
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [transitionTarget, setTransitionTarget] = useState("");
  const [transitionNote, setTransitionNote] = useState("");
  const [docReqMessage, setDocReqMessage] = useState("");
  const [staffDocType, setStaffDocType] = useState<
    "independent_assessment" | "consignment_agreement" | "condition_report"
  >("independent_assessment");
  const [busyAction, setBusyAction] = useState(false);

  // Valuation Proposal Form
  const [valMin, setValMin] = useState("");
  const [valMax, setValMax] = useState("");
  const [valCurrency, setValCurrency] = useState("USD");
  const [valMethodology, setValMethodology] = useState(
    "Comparative market comps and preliminary documentation review"
  );
  const [valSpecialistStatus, setValSpecialistStatus] = useState<"pending" | "completed">("pending");
  const [valSpecialistName, setValSpecialistName] = useState("");
  const [valNotes, setValNotes] = useState("");

  const loadConsignmentsAndValuations = useCallback(async () => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      setLoading(true);
      setError("");
      const [conRes, valRes, docRes] = await Promise.all([
        darbaarApi.consignments.listAdmin(
          {
            status: statusFilter,
            category: categoryFilter,
            search: searchTerm.trim() || undefined,
            page,
            limit: 10,
          },
          token
        ),
        darbaarApi.valuations.listAdmin({ page: 1, limit: 30 }, token),
        darbaarApi.documents.listAdmin({}, token),
      ]);

      setConsignments(Array.isArray(conRes?.consignments) ? conRes.consignments : []);
      setTotalPages(conRes?.totalPages || 1);
      setTotalCount(conRes?.total || 0);
      setValuations(Array.isArray(valRes?.valuations) ? valRes.valuations : []);
      setAuthorizedDocs(Array.isArray(docRes?.documents) ? docRes.documents : []);
    } catch (err: any) {
      setError(err?.message || "Unable to load consignment queue.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, searchTerm, page]);

  useEffect(() => {
    loadConsignmentsAndValuations();
  }, [loadConsignmentsAndValuations]);

  const selectedConsignment = consignments.find((c) => c._id === selectedId) || null;
  const selectedValuation =
    selectedConsignment &&
    (selectedConsignment.linkedValuationId && typeof selectedConsignment.linkedValuationId === "object"
      ? selectedConsignment.linkedValuationId
      : valuations.find(
          (v) =>
            v.consignmentId &&
            (v.consignmentId._id === selectedConsignment._id ||
              v.consignmentId === selectedConsignment._id)
        ));

  useEffect(() => {
    if (!selectedConsignment) return;
    const options = (NEXT_STATUS_OPTIONS[selectedConsignment.status] || []).filter((opt) =>
      userRole === "admin" ? true : opt !== "Sold" && opt !== "Closed"
    );
    setTransitionTarget(options[0] || "");
    setTransitionNote("");
    setDocReqMessage("");

    if (selectedValuation) {
      setValMin(String(selectedValuation.indicativeRange?.min ?? ""));
      setValMax(String(selectedValuation.indicativeRange?.max ?? ""));
      setValCurrency(selectedValuation.indicativeRange?.currency || "USD");
      setValMethodology(
        selectedValuation.methodology ||
          "Comparative market comps and preliminary documentation review"
      );
      setValSpecialistStatus(selectedValuation.specialistAssessmentStatus || "pending");
      setValSpecialistName(selectedValuation.assignedSpecialist || "");
      setValNotes(selectedValuation.notes || "");
    } else {
      setValMin("");
      setValMax("");
      setValCurrency(selectedConsignment.sellerEstimatedValue?.currency || "USD");
      setValMethodology("Comparative market comps and preliminary documentation review");
      setValSpecialistStatus("pending");
      setValSpecialistName("");
      setValNotes("");
    }
  }, [selectedId, selectedConsignment?._id]);

  const handleTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConsignment || !transitionTarget) return;
    const token = localStorage.getItem("darbaar_token") || "";
    try {
      setBusyAction(true);
      setNotice(null);
      const res = await darbaarApi.consignments.transitionStatus(
        selectedConsignment._id,
        {
          status: transitionTarget,
          note: transitionNote.trim() || undefined,
          reason:
            transitionTarget === "Rejected" || transitionTarget === "Withdrawn"
              ? transitionNote.trim() || "Updated by advisory team."
              : undefined,
        },
        token
      );
      await loadConsignmentsAndValuations();
      onDataChanged?.();
      setNotice({
        type: "success",
        message: `${res.message} ${
          res.notificationSent ? "(Email sent)" : "(Email skipped/unavailable)"
        }`,
      });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Status transition failed." });
    } finally {
      setBusyAction(false);
    }
  };

  const handleRequestDocumentation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConsignment || !docReqMessage.trim()) return;
    const token = localStorage.getItem("darbaar_token") || "";
    try {
      setBusyAction(true);
      setNotice(null);
      const res = await darbaarApi.consignments.requestDocumentation(
        selectedConsignment._id,
        { message: docReqMessage.trim(), moveToDocumentationRequired: true },
        token
      );
      setDocReqMessage("");
      await loadConsignmentsAndValuations();
      onDataChanged?.();
      setNotice({
        type: "success",
        message: `${res.message} ${
          res.notificationSent ? "(Email sent)" : "(Email skipped/unavailable)"
        }`,
      });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Documentation request failed." });
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveValuationProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConsignment) return;
    const token = localStorage.getItem("darbaar_token") || "";
    const min = Number(valMin);
    const max = Number(valMax);
    if (Number.isNaN(min) || Number.isNaN(max) || max < min) {
      setNotice({ type: "error", message: "Maximum range must be >= minimum range." });
      return;
    }

    try {
      setBusyAction(true);
      setNotice(null);
      if (selectedValuation?._id) {
        const res = await darbaarApi.valuations.update(
          selectedValuation._id,
          {
            min,
            max,
            currency: valCurrency,
            methodology: valMethodology.trim(),
            specialistAssessmentStatus: valSpecialistStatus,
            assignedSpecialist: valSpecialistName.trim() || undefined,
            notes: valNotes.trim() || undefined,
          },
          token
        );
        setNotice({ type: "success", message: res.message || "Valuation proposal revised." });
      } else {
        const res = await darbaarApi.valuations.create(
          {
            consignmentId: selectedConsignment._id,
            min,
            max,
            currency: valCurrency,
            methodology: valMethodology.trim(),
            specialistAssessmentStatus: valSpecialistStatus,
            assignedSpecialist: valSpecialistName.trim() || undefined,
            notes: valNotes.trim() || undefined,
          },
          token
        );
        setNotice({
          type: "success",
          message: `${res.message} ${
            res.notificationSent ? "(Email sent)" : "(Email skipped/unavailable)"
          }`,
        });
      }
      await loadConsignmentsAndValuations();
      onDataChanged?.();
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to save valuation proposal." });
    } finally {
      setBusyAction(false);
    }
  };

  const handleOpenAuthorizedDoc = async (docId: string) => {
    const token = localStorage.getItem("darbaar_token") || "";
    try {
      const res = await darbaarApi.documents.getAccessUrl(docId, token);
      if (res.accessUrl) {
        window.open(res.accessUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Unable to open document." });
    }
  };

  const handleStaffDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedConsignment) return;
    const token = localStorage.getItem("darbaar_token") || "";
    try {
      setBusyAction(true);
      setNotice(null);
      await darbaarApi.documents.upload(
        file,
        { documentType: staffDocType, consignmentId: selectedConsignment._id },
        token
      );
      await loadConsignmentsAndValuations();
      onDataChanged?.();
      setNotice({
        type: "success",
        message: "Staff document stored securely in private vault.",
      });
    } catch (err: any) {
      setNotice({ type: "error", message: err?.message || "Document upload failed." });
    } finally {
      setBusyAction(false);
    }
  };

  const allowedTransitions = selectedConsignment
    ? (NEXT_STATUS_OPTIONS[selectedConsignment.status] || []).filter((opt) =>
        userRole === "admin" ? true : opt !== "Sold" && opt !== "Closed"
      )
    : [];

  return (
    <div className="space-y-6">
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

      {/* Filter Bar */}
      <div className="bg-white border border-[#E5E5EA] p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-serif text-[#111111]">
              Consignment Submissions &amp; Valuation Proposals
            </h2>
            <p className="text-xs text-[#686868]">
              Review seller consignments, request missing documents, manage lifecycle states, and issue preliminary valuations.
            </p>
          </div>
          <button
            type="button"
            onClick={loadConsignmentsAndValuations}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E5EA] text-xs text-[#263A31]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh ({totalCount})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setPage(1);
              setSearchTerm(e.target.value);
            }}
            placeholder="Search reference, title, or maker..."
            className="min-h-[42px] px-3 py-2 bg-[#F7F5F0] border border-[#E5E5EA] text-xs"
          />
          <select
            aria-label="Filter consignments by status"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="min-h-[42px] px-3 py-2 bg-[#F7F5F0] border border-[#E5E5EA] text-xs"
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All Statuses" : s}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter consignments by category"
            value={categoryFilter}
            onChange={(e) => {
              setPage(1);
              setCategoryFilter(e.target.value);
            }}
            className="min-h-[42px] px-3 py-2 bg-[#F7F5F0] border border-[#E5E5EA] text-xs"
          >
            <option value="all">All Categories</option>
            <option value="fine-art">Fine Art</option>
            <option value="timepieces">Timepieces</option>
            <option value="collectibles">Collectibles</option>
            <option value="private-sales">Private Sales</option>
          </select>
        </div>

        {error && <p className="text-xs text-red-700">{error}</p>}

        {/* Consignment Queue Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-[#F7F5F0] text-[#686868] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3">Reference</th>
                <th className="p-3">Property &amp; Seller</th>
                <th className="p-3">Seller Estimate</th>
                <th className="p-3">Approved Proposal</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5EA]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-[#686868]">
                    Loading consignments...
                  </td>
                </tr>
              ) : consignments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#686868] bg-[#F7F5F0]">
                    No consignment records match the current filters.
                  </td>
                </tr>
              ) : (
                consignments.map((c) => (
                  <tr
                    key={c._id}
                    className={
                      selectedId === c._id ? "bg-[#F7F5F0]" : "hover:bg-[#F7F5F0]/50"
                    }
                  >
                    <td className="p-3 font-mono text-[#745B2D]">{c.referenceNumber}</td>
                    <td className="p-3">
                      <p className="font-medium text-[#111111]">{c.assetTitle}</p>
                      <span className="text-[11px] text-[#686868]">
                        {c.makerOrArtist} •{" "}
                        {c.sellerId && typeof c.sellerId === "object"
                          ? c.sellerId.email
                          : c.preferredContact?.email}
                      </span>
                    </td>
                    <td className="p-3 font-mono">
                      {c.sellerEstimatedValue?.currency}{" "}
                      {Number(c.sellerEstimatedValue?.amount || 0).toLocaleString("en-US")}
                    </td>
                    <td className="p-3">
                      {c.approvedValuation?.min !== undefined ? (
                        <div>
                          <span className="font-mono text-[#263A31] font-semibold block">
                            {c.approvedValuation.currency}{" "}
                            {Number(c.approvedValuation.min).toLocaleString("en-US")} –{" "}
                            {Number(c.approvedValuation.max).toLocaleString("en-US")}
                          </span>
                          <span className="text-[10px] uppercase text-[#745B2D]">
                            Seller: {c.approvedValuation.sellerDecision || "pending"}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#686868] italic">Not proposed</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-[#EAE5DC] text-[#263A31] text-[10px] uppercase tracking-wider font-semibold">
                        {c.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(selectedId === c._id ? null : c._id)}
                        className="px-3 py-1.5 bg-[#263A31] text-white text-[10px] uppercase tracking-wider"
                      >
                        {selectedId === c._id ? "Close" : "Manage"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-[#E5E5EA] text-xs">
            <span className="text-[#686868]">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 border border-[#E5E5EA] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 border border-[#E5E5EA] disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Selected Consignment Operations Workspace */}
      {selectedConsignment && (
        <div className="bg-white border border-[#A68A55] p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E5EA] pb-4">
            <div>
              <span className="text-[10px] font-mono text-[#745B2D]">
                {selectedConsignment.referenceNumber} • {selectedConsignment.category}
              </span>
              <h3 className="text-xl font-serif text-[#111111]">
                {selectedConsignment.assetTitle}
              </h3>
            </div>
            <span className="px-3 py-1 bg-[#263A31] text-[#C4AC79] text-[10px] uppercase tracking-wider font-semibold self-start">
              Current Status: {selectedConsignment.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3 bg-[#F7F5F0] p-4 border border-[#E5E5EA]">
              <h4 className="font-semibold uppercase tracking-wider text-[10px] text-[#745B2D]">
                Submission Details
              </h4>
              <p>
                <strong>Maker:</strong> {selectedConsignment.makerOrArtist}
              </p>
              <p>
                <strong>Description:</strong> {selectedConsignment.description}
              </p>
              <p>
                <strong>Condition:</strong> {selectedConsignment.condition}
              </p>
              <p>
                <strong>Provenance:</strong> {selectedConsignment.provenanceSummary}
              </p>
              <p>
                <strong>Ownership Declared:</strong>{" "}
                {selectedConsignment.ownershipDeclared ? "Yes" : "No"}
              </p>
              <p>
                <strong>Seller Estimate:</strong> {selectedConsignment.sellerEstimatedValue?.currency}{" "}
                {Number(selectedConsignment.sellerEstimatedValue?.amount || 0).toLocaleString("en-US")}{" "}
                <em className="text-[#686868]">(Seller estimate only; not professional valuation)</em>
              </p>
            </div>

            {/* Private Documents Attached */}
            <div className="space-y-3 bg-[#F7F5F0] p-4 border border-[#E5E5EA]">
              <h4 className="font-semibold uppercase tracking-wider text-[10px] text-[#745B2D]">
                Attached Private Documents
              </h4>
              {[
                ...(selectedConsignment.photoDocumentIds || []),
                ...(selectedConsignment.supportingDocumentIds || []),
              ].length === 0 ? (
                <p className="text-[#686868]">No documents attached to this submission yet.</p>
              ) : (
                <ul className="space-y-2">
                  {[
                    ...(selectedConsignment.photoDocumentIds || []),
                    ...(selectedConsignment.supportingDocumentIds || []),
                  ].map((doc: any) => (
                    <li
                      key={doc._id}
                      className="flex items-center justify-between gap-2 bg-white px-3 py-2 border border-[#E5E5EA]"
                    >
                      <div className="min-w-0">
                        <span className="block font-mono truncate">{doc.originalFilename}</span>
                        <span className="text-[10px] uppercase text-[#745B2D]">
                          {doc.documentType}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenAuthorizedDoc(doc._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#263A31] text-white text-[10px] uppercase"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Signed View</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="pt-3 border-t border-[#E5E5EA] flex flex-wrap items-center gap-2">
                <select
                  aria-label="Staff document classification"
                  value={staffDocType}
                  onChange={(e) => setStaffDocType(e.target.value as any)}
                  className="min-h-[36px] px-2.5 py-1 bg-white border border-[#E5E5EA] text-[11px]"
                >
                  <option value="independent_assessment">Independent Assessment</option>
                  <option value="consignment_agreement">Consignment Agreement</option>
                  <option value="condition_report">Condition Report</option>
                </select>
                <label className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#263A31] text-white text-[10px] uppercase tracking-wider cursor-pointer">
                  <Upload className="w-3 h-3" />
                  <span>{busyAction ? "Uploading..." : "Attach Staff PDF/Img"}</span>
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    disabled={busyAction}
                    onChange={handleStaffDocUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lifecycle Status Transition */}
            <form
              onSubmit={handleTransition}
              className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3"
            >
              <h4 className="text-[10px] uppercase tracking-wider font-semibold text-[#745B2D]">
                Update Lifecycle Status
              </h4>
              {allowedTransitions.length === 0 ? (
                <p className="text-xs text-[#686868]">
                  No further status transitions permitted for your role from &ldquo;
                  {selectedConsignment.status}&rdquo;.
                </p>
              ) : (
                <>
                  <select
                    aria-label="Next consignment status"
                    value={transitionTarget}
                    onChange={(e) => setTransitionTarget(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#E5E5EA] text-xs"
                  >
                    {allowedTransitions.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={2}
                    value={transitionNote}
                    onChange={(e) => setTransitionNote(e.target.value)}
                    placeholder="Internal or status note / rejection reason..."
                    className="w-full px-3 py-2 bg-white border border-[#E5E5EA] text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="w-full min-h-[40px] px-4 py-2 bg-[#263A31] text-white text-[11px] uppercase tracking-wider"
                  >
                    Apply Status Change
                  </button>
                </>
              )}
            </form>

            {/* Request Missing Documentation */}
            <form
              onSubmit={handleRequestDocumentation}
              className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3"
            >
              <h4 className="text-[10px] uppercase tracking-wider font-semibold text-[#745B2D]">
                Request Additional Documentation
              </h4>
              <textarea
                rows={3}
                value={docReqMessage}
                onChange={(e) => setDocReqMessage(e.target.value)}
                placeholder="Specify missing ownership proof, invoice, serial plate, or provenance record..."
                className="w-full px-3 py-2 bg-white border border-[#E5E5EA] text-xs"
              />
              <button
                type="submit"
                disabled={busyAction || !docReqMessage.trim()}
                className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-white border border-[#263A31] text-[#263A31] text-[11px] uppercase tracking-wider disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Documentation Request</span>
              </button>
            </form>

            {/* Preliminary Valuation Proposal Builder */}
            <form
              onSubmit={handleSaveValuationProposal}
              className="p-4 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] uppercase tracking-wider font-semibold text-[#745B2D]">
                  {selectedValuation ? "Revise Valuation Proposal" : "Issue Valuation Proposal"}
                </h4>
                <Scale className="w-4 h-4 text-[#A68A55]" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min={0}
                  required
                  value={valMin}
                  onChange={(e) => setValMin(e.target.value)}
                  placeholder="Low"
                  className="min-h-[38px] px-2.5 py-1.5 bg-white border border-[#E5E5EA] text-xs"
                />
                <input
                  type="number"
                  min={0}
                  required
                  value={valMax}
                  onChange={(e) => setValMax(e.target.value)}
                  placeholder="High"
                  className="min-h-[38px] px-2.5 py-1.5 bg-white border border-[#E5E5EA] text-xs"
                />
                <select
                  value={valCurrency}
                  onChange={(e) => setValCurrency(e.target.value)}
                  className="min-h-[38px] px-2 py-1.5 bg-white border border-[#E5E5EA] text-xs"
                >
                  {["USD", "INR", "GBP", "EUR", "CHF", "AED", "SGD", "HKD"].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={valSpecialistStatus}
                onChange={(e) => setValSpecialistStatus(e.target.value as any)}
                className="w-full min-h-[38px] px-2.5 py-1.5 bg-white border border-[#E5E5EA] text-xs"
              >
                <option value="pending">Independent Specialist Assessment: Pending</option>
                <option value="completed">Independent Specialist Assessment: Completed</option>
              </select>

              <input
                type="text"
                value={valMethodology}
                onChange={(e) => setValMethodology(e.target.value)}
                placeholder="Valuation methodology..."
                required
                className="w-full min-h-[38px] px-2.5 py-1.5 bg-white border border-[#E5E5EA] text-xs"
              />

              <input
                type="text"
                value={valNotes}
                onChange={(e) => setValNotes(e.target.value)}
                placeholder="Supporting notes..."
                className="w-full min-h-[38px] px-2.5 py-1.5 bg-white border border-[#E5E5EA] text-xs"
              />

              <button
                type="submit"
                disabled={busyAction}
                className="w-full min-h-[40px] px-4 py-2 bg-[#263A31] text-white text-[11px] uppercase tracking-wider"
              >
                {selectedValuation ? "Save Revised Proposal" : "Issue Preliminary Proposal"}
              </button>

              {selectedValuation?.history?.length > 0 && (
                <p className="text-[10px] text-[#686868]">
                  Revisions recorded: {selectedValuation.history.length} • Current Seller Decision:{" "}
                  <strong className="uppercase text-[#111111]">
                    {selectedValuation.sellerDecision}
                  </strong>
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Authorized Private Documents Registry */}
      <div className="bg-white border border-[#E5E5EA] p-4 sm:p-6 space-y-4">
        <div>
          <h3 className="text-lg font-serif text-[#111111]">Authorized Document Registry</h3>
          <p className="text-xs text-[#686868]">
            Scoped to your administrative or advisory clearance; every access issues a 120-second signed URL and writes to AuditLog.
          </p>
        </div>

        {authorizedDocs.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#686868] bg-[#F7F5F0] border border-[#E5E5EA]">
            No consignment documents uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {authorizedDocs.slice(0, 12).map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 bg-[#F7F5F0] border border-[#E5E5EA] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-[#745B2D] font-semibold block">
                    {String(doc.documentType || "").replace("_", " ")} •{" "}
                    {doc.consignment?.referenceNumber || "Standalone"}
                  </span>
                  <p className="font-mono text-[#111111] truncate">{doc.originalFilename}</p>
                  {doc.owner?.email && (
                    <span className="text-[10px] text-[#686868] block">{doc.owner.email}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenAuthorizedDoc(doc.id)}
                  className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 bg-[#263A31] text-white text-[10px] uppercase tracking-wider flex-shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
