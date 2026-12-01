import { formatBytes } from "../utils/filingHelpers.js";
import { Icon } from "./Icons.jsx";

export function PageHeading({ eyebrow, title, description, actions = null }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#285f99]">
          {eyebrow}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
          {description}
        </p>
      </div>
      {actions && <div className="no-print flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Alert({ children, tone = "error" }) {
  const styles =
    tone === "error"
      ? "border-rose-200 bg-rose-50 text-rose-800"
      : tone === "warning"
        ? "border-amber-200 bg-amber-50 text-amber-900"
        : "border-blue-200 bg-blue-50 text-blue-800";

  return (
    <div
      className={`flex gap-3 rounded-lg border px-4 py-3 text-sm ${styles}`}
      role={tone === "error" ? "alert" : undefined}
    >
      <Icon
        name={tone === "info" ? "info" : "warning"}
        className="mt-0.5 h-4 w-4 shrink-0"
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function DetailCard({ label, children, wide = false, badge = null }) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-xs ${wide ? "md:col-span-2" : ""}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-400">
          {label}
        </p>
        {badge}
      </div>
      <div className="text-sm leading-6 text-slate-700">
        {children || (
          <span className="italic text-slate-400">
            Not found in uploaded documents
          </span>
        )}
      </div>
    </div>
  );
}

export function PillList({ values }) {
  if (!values?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((value) => (
        <span
          key={value}
          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
        >
          {value}
        </span>
      ))}
    </div>
  );
}

export function DocumentsList({ documents }) {
  return (
    <div className="divide-y divide-slate-100">
      {documents.map((document) => (
        <div
          key={`${document.filename}-${document.role}`}
          className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <Icon name="document" className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-700">
              {document.filename}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {document.role === "main_petition"
                ? "Main petition"
                : "Supporting document"}
              {document.pageCount
                ? ` · ${document.pageCount} page${document.pageCount === 1 ? "" : "s"}`
                : ""}
              {` · ${formatBytes(document.size)}`}
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            Analyzed
          </span>
        </div>
      ))}
    </div>
  );
}

export function ScrutinySummary({ scrutiny, compact = false }) {
  const ready = scrutiny.overallStatus === "ready_for_registry_review";
  return (
    <div
      className={`rounded-xl border p-5 ${ready ? "border-emerald-200 bg-emerald-50/90" : "border-rose-200 bg-rose-50/90"}`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${ready ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}
          >
            <Icon name={ready ? "check" : "warning"} />
          </span>
          <div>
            <p
              className={`text-xs font-bold uppercase tracking-[0.14em] ${ready ? "text-emerald-700" : "text-rose-700"}`}
            >
              Overall procedural status
            </p>
            <p
              className={`mt-1 text-lg font-bold tracking-tight ${ready ? "text-emerald-950" : "text-rose-950"}`}
            >
              {ready ? "READY FOR REGISTRY REVIEW" : "NEEDS CORRECTION"}
            </p>
            {!compact && (
              <p className="mt-1 text-sm text-slate-600">
                {ready
                  ? "No blocking procedural defects were detected."
                  : `${scrutiny.counts.defect} blocking defect${scrutiny.counts.defect === 1 ? " requires" : "s require"} attention before approval.`}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full border border-emerald-200 bg-white/90 px-2.5 py-1.5 text-emerald-700">
            {scrutiny.counts.pass} passed
          </span>
          <span className="rounded-full border border-amber-200 bg-white/90 px-2.5 py-1.5 text-amber-700">
            {scrutiny.counts.warning} warning{scrutiny.counts.warning === 1 ? "" : "s"}
          </span>
          <span className="rounded-full border border-rose-200 bg-white/90 px-2.5 py-1.5 text-rose-700">
            {scrutiny.counts.defect} defect{scrutiny.counts.defect === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PageActions({ onBack, backLabel, onContinue, continueLabel }) {
  return (
    <div className="no-print mt-7 flex flex-col-reverse justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row">
      <button type="button" onClick={onBack} className="secondary-button">
        {backLabel}
      </button>
      <button type="button" onClick={onContinue} className="primary-button">
        {continueLabel}
        <Icon name="arrow" className="h-4 w-4" />
      </button>
    </div>
  );
}
