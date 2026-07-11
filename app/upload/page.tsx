"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import RecordsBadge from "@/components/RecordsBadge";

const DOC_TYPES = [
  "Publication",
  "Certification",
  "Internship",
  "Workshop",
  "Hackathon",
  "Patent",
  "Sports",
  "Cultural",
  "Other",
];

type Fields = {
  name: string;
  achievement_type: string;
  title: string;
  organization: string;
  date: string;
};

const EMPTY_FIELDS: Fields = { name: "", achievement_type: "", title: "", organization: "", date: "" };

function capitalize(s: string) {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function UploadPage() {
  const [stage, setStage] = useState<"idle" | "analyzing" | "result" | "error">("idle");
  const [role, setRole] = useState<"student" | "faculty">("student");
  const [docType, setDocType] = useState("Hackathon");
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fields, setFields] = useState<Fields>(EMPTY_FIELDS);
  const [confidence, setConfidence] = useState(0);
  const [flags, setFlags] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setFileName(file.name);
    setStage("analyzing");
    try {
      const fileBase64 = await fileToBase64(file);
      const res = await fetch("/api/verify-achievement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileBase64, mimeType: file.type }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMessage(data.error || "Verification failed.");
        setStage("error");
        return;
      }
      setFields({
        name: data.person_name || "",
        achievement_type: data.achievement_type || "",
        title: data.event_or_title || "",
        organization: data.issuing_organization || "",
        date: data.date || "",
      });
      setConfidence(Math.round((data.confidence || 0) * 100));
      setFlags(data.flags || []);
      setStage("result");
    } catch {
      setErrorMessage("Could not reach the verification service.");
      setStage("error");
    }
  }

  function onPickFile() {
    fileInputRef.current?.click();
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function onReset() {
    setStage("idle");
    setFileName("");
    setErrorMessage("");
    setFields(EMPTY_FIELDS);
    setConfidence(0);
    setFlags([]);
    setSubmitted(false);
  }

  async function onSubmit() {
    await fetch("/api/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        person_name: fields.name,
        achievement_type: fields.achievement_type,
        title: fields.title,
        organization: fields.organization,
        date: fields.date,
        confidence,
      }),
    });
    setSubmitted(true);
  }

  const circumference = 226;
  const ringOffset = circumference - (circumference * confidence) / 100;

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-b from-[#f7f5f1] to-[#f0ede6] px-6 py-12">
      <div className="w-full max-w-[580px]">
        <Link href="/" className="mb-[18px] inline-flex items-center gap-[6px] text-[13px] font-bold text-[#5a6270] no-underline">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M15 18l-6-6 6-6" stroke="#5a6270" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to Dashboard
        </Link>

        <div className="mb-[26px] text-center">
          <div className="mb-[18px] flex justify-center">
            <RecordsBadge />
          </div>
          <div className="mb-[7px] font-serif text-[29px] font-extrabold tracking-[-0.02em] text-[#182534]">
            Achievement Verifier
          </div>
          <div className="text-[15px] text-[#697586]">Automated verification of student &amp; faculty achievement records</div>
        </div>

        <div className="rounded-2xl border border-[#e5e1d8] bg-white p-[30px] shadow-[0_1px_2px_rgba(20,30,45,0.04),0_12px_32px_rgba(20,30,45,0.06)]">
          {stage === "idle" && (
            <div>
              <div className="mb-4 flex gap-[6px] rounded-[11px] bg-[#f1efe9] p-1">
                <button
                  onClick={() => setRole("student")}
                  className={`flex-1 rounded-lg py-[9px] text-[13.5px] font-bold transition-colors ${
                    role === "student" ? "bg-white text-[#1e3a5f] shadow-[0_1px_3px_rgba(20,30,45,0.1)]" : "bg-transparent text-[#8a8f98]"
                  }`}
                >
                  Student Achievement
                </button>
                <button
                  onClick={() => setRole("faculty")}
                  className={`flex-1 rounded-lg py-[9px] text-[13.5px] font-bold transition-colors ${
                    role === "faculty" ? "bg-white text-[#1e3a5f] shadow-[0_1px_3px_rgba(20,30,45,0.1)]" : "bg-transparent text-[#8a8f98]"
                  }`}
                >
                  Faculty Achievement
                </button>
              </div>

              <div className="mb-5">
                <label className="mb-[7px] block text-xs font-bold tracking-[0.04em] text-[#4a5568] uppercase">
                  Document Type
                </label>
                <select
                  className="av-select w-full cursor-pointer rounded-[9px] border border-[#d8d3c9] bg-[#fdfcfa] py-[11px] pr-9 pl-[13px] text-[14.5px] font-semibold text-[#1c2b3a] outline-none"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                >
                  {DOC_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                }}
                onDrop={onDrop}
                onClick={onPickFile}
                className={`flex cursor-pointer flex-col items-center rounded-[14px] border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragOver ? "border-[#1e3a5f] bg-[#eef2f6]" : "border-[#d7dde3] bg-[#fbfaf7]"
                }`}
              >
                <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={onFileChange} />
                <div className="mb-[18px] flex h-[60px] w-[60px] items-center justify-center rounded-[14px] border border-[#d7e0e9] bg-[#eef2f6]">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#1e3a5f" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M14 2v6h6" stroke="#1e3a5f" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M9 15l2 2 4-4" stroke="#1e3a5f" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="mb-2 max-w-[340px] text-[15.5px] font-bold text-[#182534]">
                  Securely upload achievement documentation
                </div>
                <div className="mb-[22px] text-[13px] text-[#8a8f98]">for automated verification &nbsp;·&nbsp; PDF, PNG or JPG</div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPickFile();
                  }}
                  className="rounded-[9px] bg-[#1e3a5f] px-7 py-3 text-[14.5px] font-bold tracking-[0.01em] text-white shadow-[0_6px_16px_rgba(30,58,95,0.22)]"
                >
                  Upload Certificate
                </button>
              </div>
            </div>
          )}

          {stage === "analyzing" && (
            <div className="flex flex-col items-center px-3 py-11">
              <div className="relative mb-6 h-[68px] w-[68px]">
                <div className="absolute inset-0 animate-pulse rounded-full bg-[radial-gradient(circle,rgba(30,58,95,0.18),transparent_70%)]" />
                <svg width="68" height="68" viewBox="0 0 68 68" className="relative animate-spin">
                  <circle cx="34" cy="34" r="28" fill="none" stroke="rgba(30,58,95,0.12)" strokeWidth="4" />
                  <circle cx="34" cy="34" r="28" fill="none" stroke="#1e3a5f" strokeWidth="4" strokeLinecap="round" strokeDasharray="56 122" />
                </svg>
              </div>
              <div className="mb-2 text-base font-bold text-[#182534]">Analyzing document...</div>
              <div className="relative h-[5px] w-[230px] overflow-hidden rounded-full bg-[#eceae4]">
                <div className="absolute inset-0 animate-[shimmer_1.3s_linear_infinite] bg-[length:400px_100%] bg-[linear-gradient(90deg,transparent,rgba(30,58,95,0.55),transparent)]" />
              </div>
              <div className="mt-[14px] font-mono text-[12.5px] text-[#9a9fa8]">
                Extracting fields · verifying seal · checking authority
              </div>
            </div>
          )}

          {stage === "error" && (
            <div className="flex flex-col items-center px-3 py-11 text-center">
              <div className="mb-4 flex h-[60px] w-[60px] items-center justify-center rounded-[14px] border border-[#e8d5a8] bg-[#fbf1de]">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="#8a5f16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="mb-2 text-base font-bold text-[#182534]">Verification failed</div>
              <div className="mb-6 max-w-[340px] text-[13.5px] text-[#697586]">{errorMessage}</div>
              <button
                onClick={onReset}
                className="rounded-[9px] bg-[#1e3a5f] px-7 py-3 text-[14.5px] font-bold text-white shadow-[0_6px_16px_rgba(30,58,95,0.22)]"
              >
                Try Again
              </button>
            </div>
          )}

          {stage === "result" && (
            <div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex flex-1 items-center gap-[10px]">
                  <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-[#d7e0e9] bg-[#eef2f6]">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#1e3a5f" strokeWidth="1.8" strokeLinejoin="round" />
                      <path d="M14 2v6h6" stroke="#1e3a5f" strokeWidth="1.8" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-[#182534]">
                      {docType} · {capitalize(role)}
                    </div>
                    <div className="text-[12.5px] text-[#8a8f98]">{fileName}</div>
                  </div>
                </div>
                <button
                  onClick={onReset}
                  className="rounded-lg border border-[#d8d3c9] bg-transparent px-[14px] py-2 text-[12.5px] font-bold text-[#5a6270]"
                >
                  New Upload
                </button>
              </div>

              <div className="mb-5 flex items-center gap-5 rounded-[13px] border border-[#dde8dc] bg-[#f6f8f5] px-5 py-[18px]">
                <div className="relative h-21 w-21 shrink-0">
                  <svg width="84" height="84" viewBox="0 0 84 84" className="-rotate-90">
                    <circle cx="42" cy="42" r="36" fill="none" stroke="#e2e9e1" strokeWidth="7" />
                    <circle
                      cx="42"
                      cy="42"
                      r="36"
                      fill="none"
                      stroke="#4c7a5e"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray="226"
                      style={{ strokeDashoffset: ringOffset, transition: "stroke-dashoffset 1.4s cubic-bezier(0.16,1,0.3,1)" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="font-mono text-[19px] font-extrabold text-[#2f4a3a]">{confidence}%</div>
                  </div>
                </div>
                <div>
                  <div className="mb-2 inline-flex items-center gap-[6px] rounded-full border border-[#b9d6c1] bg-[#dcebe0] px-[11px] py-[5px] text-[11.5px] font-bold tracking-[0.03em] text-[#2f5a41] uppercase">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6L9 17l-5-5" stroke="#2f5a41" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Verification Complete
                  </div>
                  <div className="text-[13.5px] leading-[1.5] text-[#3d4a56]">
                    Layout, seal, and issuing authority patterns matched institutional records.
                  </div>
                </div>
              </div>

              {flags.length > 0 && (
                <div className="mb-5 flex flex-wrap gap-2">
                  {flags.map((flag) => (
                    <div
                      key={flag}
                      className="flex items-center gap-[6px] rounded-full border border-[#e8d5a8] bg-[#fbf1de] px-3 py-[7px] text-[12.5px] font-bold text-[#8a5f16]"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="#8a5f16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {flag}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-[14px]">
                {([
                  ["name", "Name"],
                  ["achievement_type", "Type"],
                  ["title", "Title"],
                  ["organization", "Organization"],
                  ["date", "Date"],
                ] as const).map(([key, label]) => (
                  <div key={key}>
                    <label className="mb-[6px] block text-[11.5px] font-bold tracking-[0.04em] text-[#8a8f98] uppercase">
                      {label}
                    </label>
                    <input
                      className="av-input"
                      value={fields[key]}
                      onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={onSubmit}
                disabled={submitted}
                className="mt-6 w-full rounded-[9px] bg-[#1e3a5f] py-[13px] text-[14.5px] font-bold text-white shadow-[0_6px_16px_rgba(30,58,95,0.2)] disabled:opacity-70"
              >
                {submitted ? "Saved ✓" : "Confirm & Submit to Records"}
              </button>

              {submitted && (
                <div className="mt-[14px] flex items-center justify-center gap-[6px]">
                  <span className="text-[13px] font-bold text-[#2f5a41]">Saved to records.</span>
                  <Link href="/" className="text-[13px] font-bold text-[#1e3a5f] underline underline-offset-2">
                    View Dashboard →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
