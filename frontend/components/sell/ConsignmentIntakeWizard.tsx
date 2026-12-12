"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  Upload,
  FileText,
  Trash2,
  Shield,
  Lock,
  ArrowRight,
  ArrowLeft,
  Save,
  Send,
} from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { darbaarApi } from "@/lib/api";

interface UploadedDocItem {
  id: string;
  originalFilename: string;
  documentType: string;
  mimeType: string;
  sizeBytes: number;
}

const CURRENCIES = ["USD", "INR", "GBP", "EUR", "CHF", "AED", "SGD", "HKD"] as const;
const CATEGORIES = [
  { value: "fine-art", label: "Fine Art & Miniatures" },
  { value: "timepieces", label: "Rare Timepieces" },
  { value: "collectibles", label: "Antique & Heritage Collectibles" },
  { value: "private-sales", label: "Private Treaty Property" },
] as const;
const LOCATIONS = [
  "Mumbai",
  "Geneva",
  "London",
  "New York",
  "Singapore",
  "Dubai",
  "Other",
] as const;

export function ConsignmentIntakeWizard() {
  const { currentUser, loadingAuth } = useDarbaar();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submissionToken, setSubmissionToken] = useState<string>("");

  // Step 1: Property Details
  const [assetTitle, setAssetTitle] = useState("");
  const [category, setCategory] = useState<"fine-art" | "timepieces" | "collectibles" | "private-sales">("timepieces");
  const [makerOrArtist, setMakerOrArtist] = useState("");
  const [acquisitionDate, setAcquisitionDate] = useState("");
  const [description, setDescription] = useState("");

  // Step 2: Condition, Provenance & Seller Estimate
  const [condition, setCondition] = useState("");
  const [provenanceSummary, setProvenanceSummary] = useState("");
  const [estimatedValue, setEstimatedValue] = useState("");
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>("USD");

  // Step 3: Photographs & Supporting Documentation
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedDocItem[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocItem[]>([]);
  const [docTypeSelection, setDocTypeSelection] = useState<
    "ownership" | "invoice" | "provenance" | "condition_report"
  >("ownership");
  const [uploadingFile, setUploadingFile] = useState(false);

  // Step 4: Ownership Declaration & Preferred Contact
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [preferredMethod, setPreferredMethod] = useState<"email" | "phone">("email");
  const [preferredLocation, setPreferredLocation] = useState<(typeof LOCATIONS)[number]>("Mumbai");
  const [ownershipDeclared, setOwnershipDeclared] = useState(false);
  const [ownershipDeclarationText, setOwnershipDeclarationText] = useState(
    "I confirm that I am the lawful owner or authorized representative with full authority to consign this property."
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedResult, setSubmittedResult] = useState<{
    consignment: any;
    isDraft: boolean;
    notificationSent?: boolean;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && !submissionToken) {
      const token =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `con-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      setSubmissionToken(token);
    }
  }, [submissionToken]);

  useEffect(() => {
    if (currentUser) {
      if (!contactName && currentUser.fullName) setContactName(currentUser.fullName);
      if (!contactEmail && currentUser.email) setContactEmail(currentUser.email);
      if (!contactPhone && currentUser.phone) setContactPhone(currentUser.phone);
      if (currentUser.preferredCurrency && CURRENCIES.includes(currentUser.preferredCurrency)) {
        setCurrency(currentUser.preferredCurrency);
      }
      if (currentUser.preferredSalon && LOCATIONS.includes(currentUser.preferredSalon)) {
        setPreferredLocation(currentUser.preferredSalon);
      }
    }
  }, [currentUser]);

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (assetTitle.trim().length < 3) return "Please enter an asset title (at least 3 characters).";
      if (makerOrArtist.trim().length < 2) return "Please specify the maker, artist, or brand.";
      if (description.trim().length < 10) {
        return "Please provide a detailed description (at least 10 characters).";
      }
    }
    if (targetStep === 2) {
      if (condition.trim().length < 3) return "Please summarize the item's current condition.";
      if (provenanceSummary.trim().length < 5) {
        return "Please describe available provenance or acquisition history.";
      }
      const numVal = Number(estimatedValue);
      if (!estimatedValue || Number.isNaN(numVal) || numVal < 0) {
        return "Please enter a valid non-negative seller estimate.";
      }
    }
    if (targetStep === 4) {
      if (contactName.trim().length < 2) return "Please enter a contact name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
        return "Please provide a valid contact email.";
      }
    }
    return null;
  };

  const handleNextStep = () => {
    setError("");
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : prev));
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "photograph" | "supporting"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    if (file.size > 10 * 1024 * 1024) {
      setError("File exceeds the 10MB maximum limit.");
      return;
    }

    const allowed =
      kind === "photograph"
        ? ["image/jpeg", "image/png", "image/webp"]
        : ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setError(
        kind === "photograph"
          ? "Photographs must be JPEG, PNG, or WebP."
          : "Supporting documents must be PDF, JPEG, PNG, or WebP."
      );
      return;
    }

    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) {
      setError("Authentication required to upload confidential documents.");
      return;
    }

    try {
      setUploadingFile(true);
      const docType = kind === "photograph" ? "photograph" : docTypeSelection;
      const res = await darbaarApi.documents.upload(file, { documentType: docType }, token);
      if (res.success && res.document) {
        if (kind === "photograph") {
          setUploadedPhotos((prev) => [...prev, res.document]);
        } else {
          setUploadedDocs((prev) => [...prev, res.document]);
        }
      }
    } catch (err: any) {
      setError(err?.message || "Unable to upload document securely.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleRemoveUploadedDoc = async (id: string, kind: "photograph" | "supporting") => {
    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) return;
    try {
      await darbaarApi.documents.remove(id, token);
      if (kind === "photograph") {
        setUploadedPhotos((prev) => prev.filter((d) => d.id !== id));
      } else {
        setUploadedDocs((prev) => prev.filter((d) => d.id !== id));
      }
    } catch (err: any) {
      setError(err?.message || "Unable to remove document.");
    }
  };

  const handleSaveOrSubmit = async (submitImmediately: boolean) => {
    setError("");

    for (const s of [1, 2, 4]) {
      const err = validateStep(s);
      if (err) {
        setStep(s as 1 | 2 | 3 | 4);
        setError(err);
        return;
      }
    }

    if (submitImmediately && !ownershipDeclared) {
      setError("Please confirm the ownership declaration before submitting your consignment.");
      return;
    }

    const token = localStorage.getItem("darbaar_token") || "";
    if (!token) {
      setError("Please sign in to submit or save a consignment.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await darbaarApi.consignments.create(
        {
          assetTitle: assetTitle.trim(),
          category,
          makerOrArtist: makerOrArtist.trim(),
          description: description.trim(),
          acquisitionDate: acquisitionDate.trim() || undefined,
          estimatedValue: Number(estimatedValue),
          currency,
          condition: condition.trim(),
          provenanceSummary: provenanceSummary.trim(),
          ownershipDeclared,
          ownershipDeclarationText: ownershipDeclarationText.trim(),
          preferredContact: {
            fullName: contactName.trim(),
            email: contactEmail.trim().toLowerCase(),
            phone: contactPhone.trim() || undefined,
            preferredMethod,
          },
          preferredLocation,
          photoDocumentIds: uploadedPhotos.map((p) => p.id),
          supportingDocumentIds: uploadedDocs.map((d) => d.id),
          submissionToken,
          submitImmediately,
        },
        token
      );

      if (res.success && res.consignment) {
        setSubmittedResult({
          consignment: res.consignment,
          isDraft: !submitImmediately,
          notificationSent: res.notificationSent,
        });
      }
    } catch (err: any) {
      setError(err?.message || "Unable to save consignment submission.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="bg-[#F7F5F0] border border-[#E5E5EA] p-8 text-center text-xs text-[#686868]">
        Verifying your DARBAAR Vault session...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div id="consign-form" className="bg-[#F7F5F0] border border-[#E5E5EA] p-8 sm:p-10 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#263A31] text-[#C4AC79] flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#745B2D] font-semibold block">
            Authenticated Consignment Intake
          </span>
          <h2 className="text-2xl font-serif text-[#111111]">
            Sign In to Submit or Save a Consignment
          </h2>
          <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
            To protect ownership documentation, confidential valuation proposals, and status tracking, consignment submissions require an authenticated DARBAAR account.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <Link
            href="/login?redirect=/sell"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium bg-[#263A31] text-white hover:bg-[#1B2A23] transition-colors"
          >
            Sign In to Consign
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium bg-white border border-[#263A31] text-[#263A31] hover:bg-[#EAE5DC] transition-colors"
          >
            Create Collector Account
          </Link>
        </div>
      </div>
    );
  }

  if (submittedResult) {
    const c = submittedResult.consignment;
    return (
      <div id="consign-form" className="bg-[#F7F5F0] border border-[#E5E5EA] p-8 sm:p-10 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#745B2D] font-semibold block">
              {submittedResult.isDraft ? "Consignment Draft Saved" : "Consignment Submitted"}
            </span>
            <h2 className="text-2xl font-serif text-[#111111]">{c.assetTitle}</h2>
            <p className="text-xs text-[#5A5A5A]">
              Server Reference:{" "}
              <strong className="font-mono text-[#263A31]">{c.referenceNumber}</strong> • Current
              Status: <strong className="text-[#111111]">{c.status}</strong>
            </p>
          </div>
        </div>

        <div className="p-4 bg-white border border-[#E5E5EA] text-xs text-[#5A5A5A] space-y-1.5 leading-relaxed">
          <p>
            <strong>Seller Estimate Recorded:</strong> {c.sellerEstimatedValue?.currency}{" "}
            {Number(c.sellerEstimatedValue?.amount || 0).toLocaleString("en-US")}{" "}
            <span className="text-[#745B2D]">
              (Illustrative seller estimate only — not an approved professional valuation.)
            </span>
          </p>
          <p>
            {submittedResult.isDraft
              ? "You can resume, attach additional documents, or submit this draft anytime from your Client Dashboard."
              : "Submitting a consignment initiates preliminary review and does not guarantee acceptance, independent verification, or sale."}
          </p>
          {!submittedResult.isDraft && (
            <p className="text-[11px] text-[#686868]">
              Email Acknowledgement:{" "}
              {submittedResult.notificationSent
                ? "Dispatched to your contact email."
                : "Recorded in your dashboard; email dispatch skipped or unavailable on server SMTP."}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/dashboard?tab=consignments"
            className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium bg-[#263A31] text-white hover:bg-[#1B2A23] transition-colors"
          >
            Open My Consignments →
          </Link>
          <button
            type="button"
            onClick={() => {
              setSubmittedResult(null);
              setStep(1);
              setAssetTitle("");
              setMakerOrArtist("");
              setDescription("");
              setAcquisitionDate("");
              setCondition("");
              setProvenanceSummary("");
              setEstimatedValue("");
              setUploadedPhotos([]);
              setUploadedDocs([]);
              setOwnershipDeclared(false);
              setSubmissionToken(
                typeof crypto !== "undefined" && crypto.randomUUID
                  ? crypto.randomUUID()
                  : `con-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
              );
            }}
            className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium bg-white border border-[#E5E5EA] text-[#111111] hover:bg-[#EAE5DC] transition-colors"
          >
            Prepare Another Submission
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="consign-form" className="bg-[#F7F5F0] border border-[#E5E5EA] p-6 sm:p-10 space-y-8">
      {/* Header & Step Progress */}
      <div className="space-y-4 border-b border-[#E5E5EA] pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#745B2D] font-semibold block">
              Confidential Seller Intake
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#111111]">
              Submit an Asset for Consignment Review
            </h2>
          </div>
          <span className="text-xs font-mono text-[#745B2D]">Step {step} of 4</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {[
            { num: 1, label: "Property Details" },
            { num: 2, label: "Condition & Estimate" },
            { num: 3, label: "Private Documents" },
            { num: 4, label: "Declaration & Review" },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num < step) {
                  setError("");
                  setStep(item.num as 1 | 2 | 3 | 4);
                }
              }}
              className={`min-h-[44px] px-3 py-2 text-left border text-[11px] transition-colors ${
                step === item.num
                  ? "bg-[#263A31] text-white border-[#263A31]"
                  : item.num < step
                  ? "bg-white text-[#263A31] border-[#A68A55]"
                  : "bg-white/60 text-[#686868] border-[#E5E5EA]"
              }`}
            >
              <span className="block font-mono text-[9px] opacity-80">0{item.num}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Property Details */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="con-title" className="block text-xs font-medium text-[#111111]">
                Asset Title *
              </label>
              <input
                id="con-title"
                type="text"
                value={assetTitle}
                onChange={(e) => setAssetTitle(e.target.value)}
                placeholder="e.g., 18th Century Pahari Ragamala Folio or Patek Philippe Ref. 2499"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="con-category" className="block text-xs font-medium text-[#111111]">
                Department / Category *
              </label>
              <select
                id="con-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="con-maker" className="block text-xs font-medium text-[#111111]">
                Maker / Artist / Brand *
              </label>
              <input
                id="con-maker"
                type="text"
                value={makerOrArtist}
                onChange={(e) => setMakerOrArtist(e.target.value)}
                placeholder="e.g., Kangra Atelier, Cartier London, F.P. Journe"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="con-acq-date" className="block text-xs font-medium text-[#111111]">
                Acquisition Date / Period (if known)
              </label>
              <input
                id="con-acq-date"
                type="text"
                value={acquisitionDate}
                onChange={(e) => setAcquisitionDate(e.target.value)}
                placeholder="e.g., Acquired 1998 from family estate, or Circa 1965"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="con-desc" className="block text-xs font-medium text-[#111111]">
                Detailed Description &amp; Specifications *
              </label>
              <textarea
                id="con-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Dimensions, reference/serial numbers, materials, signatures, or notable features..."
                className="w-full px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Condition, Provenance & Seller Estimate */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="p-4 bg-white border-l-4 border-[#A68A55] border border-[#E5E5EA] text-xs text-[#5A5A5A] leading-relaxed">
            <strong className="text-[#111111]">Important Valuation Notice:</strong> Your estimated
            value below is recorded solely as your seller expectation. It is{" "}
            <strong>not</strong> a professional valuation, formal appraisal, or guaranteed selling
            price. Any formal preliminary range must be separately issued by an authorized DARBAAR
            advisor.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="con-estimate" className="block text-xs font-medium text-[#111111]">
                Seller Estimated Value (Not Approved Valuation) *
              </label>
              <input
                id="con-estimate"
                type="number"
                min={0}
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                placeholder="e.g., 45000"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="con-currency" className="block text-xs font-medium text-[#111111]">
                Currency *
              </label>
              <select
                id="con-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as any)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="con-condition" className="block text-xs font-medium text-[#111111]">
                Condition Summary &amp; Known Restorations *
              </label>
              <textarea
                id="con-condition"
                rows={3}
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="Describe surface preservation, originality, box/papers, servicing, or repairs..."
                className="w-full px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="con-provenance" className="block text-xs font-medium text-[#111111]">
                Available Provenance &amp; Ownership History *
              </label>
              <textarea
                id="con-provenance"
                rows={3}
                value={provenanceSummary}
                onChange={(e) => setProvenanceSummary(e.target.value)}
                placeholder="Previous exhibitions, auction receipts, family estate history, export certificates..."
                className="w-full px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111] focus:outline-none focus:border-[#A68A55]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Secure Photographs & Documents */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="p-4 bg-white border border-[#E5E5EA] text-xs text-[#5A5A5A] flex items-start gap-3">
            <Shield className="w-4 h-4 text-[#263A31] flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Uploaded files are stored in <strong>private access-controlled storage</strong> (not
              publicly listed) and are verified by file signature. Maximum 10MB per file (PDF,
              JPEG, PNG, WebP). Document upload alone does not establish independent verification.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Photographs */}
            <div className="p-5 bg-white border border-[#E5E5EA] space-y-4">
              <div>
                <h3 className="text-base font-serif text-[#111111]">Asset Photographs</h3>
                <p className="text-[11px] text-[#686868]">
                  High-resolution front, back, hallmark, or detail plates (JPEG, PNG, WebP).
                </p>
              </div>
              <label className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#263A31] text-white text-xs uppercase tracking-wider cursor-pointer hover:bg-[#1B2A23] transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingFile ? "Uploading..." : "Upload Photograph"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingFile}
                  onChange={(e) => handleFileUpload(e, "photograph")}
                  className="hidden"
                />
              </label>

              {uploadedPhotos.length > 0 && (
                <ul className="space-y-2 pt-2 border-t border-[#E5E5EA]">
                  {uploadedPhotos.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-2 text-xs bg-[#F7F5F0] px-3 py-2 border border-[#E5E5EA]"
                    >
                      <span className="truncate font-mono text-[11px]">{p.originalFilename}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveUploadedDoc(p.id, "photograph")}
                        aria-label={`Remove ${p.originalFilename}`}
                        className="text-red-700 hover:text-red-900 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Supporting Documentation */}
            <div className="p-5 bg-white border border-[#E5E5EA] space-y-4">
              <div>
                <h3 className="text-base font-serif text-[#111111]">Supporting Documentation</h3>
                <p className="text-[11px] text-[#686868]">
                  Ownership declarations, purchase invoices, provenance letters, or reports (PDF/Image).
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="doc-type-select" className="block text-[11px] font-medium text-[#111111]">
                  Document Category
                </label>
                <select
                  id="doc-type-select"
                  value={docTypeSelection}
                  onChange={(e) => setDocTypeSelection(e.target.value as any)}
                  className="w-full min-h-[44px] px-3 py-2 bg-[#F7F5F0] border border-[#E5E5EA] text-xs text-[#111111]"
                >
                  <option value="ownership">Ownership Document</option>
                  <option value="invoice">Purchase Invoice / Receipt</option>
                  <option value="provenance">Provenance Record</option>
                  <option value="condition_report">Prior Condition Report</option>
                </select>
              </div>

              <label className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#263A31] text-[#263A31] text-xs uppercase tracking-wider cursor-pointer hover:bg-[#F7F5F0] transition-colors">
                <FileText className="w-3.5 h-3.5" />
                <span>{uploadingFile ? "Uploading..." : "Upload Document (PDF/Img)"}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  disabled={uploadingFile}
                  onChange={(e) => handleFileUpload(e, "supporting")}
                  className="hidden"
                />
              </label>

              {uploadedDocs.length > 0 && (
                <ul className="space-y-2 pt-2 border-t border-[#E5E5EA]">
                  {uploadedDocs.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between gap-2 text-xs bg-[#F7F5F0] px-3 py-2 border border-[#E5E5EA]"
                    >
                      <div className="min-w-0">
                        <span className="block truncate font-mono text-[11px]">
                          {d.originalFilename}
                        </span>
                        <span className="text-[10px] uppercase text-[#745B2D]">
                          {d.documentType.replace("_", " ")}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveUploadedDoc(d.id, "supporting")}
                        aria-label={`Remove ${d.originalFilename}`}
                        className="text-red-700 hover:text-red-900 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Ownership Declaration & Contact */}
      {step === 4 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="con-cname" className="block text-xs font-medium text-[#111111]">
                Preferred Contact Name *
              </label>
              <input
                id="con-cname"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="con-cemail" className="block text-xs font-medium text-[#111111]">
                Preferred Contact Email *
              </label>
              <input
                id="con-cemail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="con-cphone" className="block text-xs font-medium text-[#111111]">
                Contact Telephone (optional)
              </label>
              <input
                id="con-cphone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="con-location" className="block text-xs font-medium text-[#111111]">
                Region / Planned Inspection Market
              </label>
              <select
                id="con-location"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value as any)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111]"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="con-method" className="block text-xs font-medium text-[#111111]">
                Preferred Contact Method
              </label>
              <select
                id="con-method"
                value={preferredMethod}
                onChange={(e) => setPreferredMethod(e.target.value as any)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#E5E5EA] text-sm text-[#111111]"
              >
                <option value="email">Confidential Email</option>
                <option value="phone">Direct Telephone</option>
              </select>
            </div>
          </div>

          {/* Ownership Declaration */}
          <div className="p-5 bg-white border border-[#E5E5EA] space-y-3">
            <label htmlFor="con-decl-text" className="block text-xs font-medium text-[#111111]">
              Ownership &amp; Authority Declaration
            </label>
            <textarea
              id="con-decl-text"
              rows={2}
              value={ownershipDeclarationText}
              onChange={(e) => setOwnershipDeclarationText(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#E5E5EA] text-xs text-[#111111]"
            />
            <label className="flex items-start gap-3 cursor-pointer text-xs text-[#111111] pt-1">
              <input
                type="checkbox"
                checked={ownershipDeclared}
                onChange={(e) => setOwnershipDeclared(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#263A31]"
              />
              <span className="leading-relaxed">
                I declare that the information provided is accurate and understand that submitting a
                consignment initiates preliminary review only—it does not guarantee acceptance,
                independent authentication, valuation approval, or sale.
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Navigation & Submit Footer */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#E5E5EA]">
        <div>
          {step > 1 && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
              }}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-[#E5E5EA] text-xs uppercase tracking-wider text-[#111111] hover:bg-[#EAE5DC]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {step >= 2 && (
            <button
              type="button"
              disabled={submitting || uploadingFile}
              onClick={() => handleSaveOrSubmit(false)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-[#263A31] text-[#263A31] text-xs uppercase tracking-wider font-medium hover:bg-[#EAE5DC] disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{submitting ? "Saving..." : "Save Draft"}</span>
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#263A31] text-white text-xs uppercase tracking-wider font-medium hover:bg-[#1B2A23]"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || uploadingFile}
              onClick={() => handleSaveOrSubmit(true)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#263A31] text-white text-xs uppercase tracking-wider font-medium hover:bg-[#1B2A23] disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-[#C4AC79]" />
              <span>{submitting ? "Submitting..." : "Submit Consignment"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
