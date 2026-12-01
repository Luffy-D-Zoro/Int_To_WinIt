import { useState } from "react";
import { downloadScrutinyReport } from "../utils/filingHelpers.js";
import { PageActions, PageHeading, ScrutinySummary } from "./FilingUi.jsx";
import { Icon } from "./Icons.jsx";

const checkStyles = {
  pass: {
    label: "Passed Checks",
    icon: "check",
    iconStyle: "bg-emerald-100 text-emerald-700",
    heading: "text-emerald-800",
  },
  warning: {
    label: "Warnings",
    icon: "warning",
    iconStyle: "bg-amber-100 text-amber-700",
    heading: "text-amber-800",
  },
  defect: {
    label: "Defects",
    icon: "x",
    iconStyle: "bg-rose-100 text-rose-700",
    heading: "text-rose-800",
  },
};

function CheckGroup({ status, checks }) {
  const style = checkStyles[status];
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className={`font-semibold ${style.heading}`}>{style.label}</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
          {checks.length}
        </span>
      </div>
      <div className="divide-y divide-slate-100 px-5">
        {checks.length ? (
          checks.map((check) => (
            <div key={check.id} className="flex gap-3 py-4">
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${style.iconStyle}`}
              >
                <Icon name={style.icon} className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800">
                  {check.title}
                </p>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  {check.message}
                </p>
                {check.source && (
                  <p className="mt-1.5 text-xs text-slate-400">
                    Source: {check.source}
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-sm text-slate-400">None</p>
        )}
      </div>
    </section>
  );
}

export function ScrutinyScreen({ data, onBack, onContinue }) {
  const [filter, setFilter] = useState("all");
  const { scrutiny } = data;

  const visibleStatuses =
    filter === "all" ? ["pass", "warning", "defect"] : [filter];
  const groups = visibleStatuses.map((status) => ({
    status,
    checks: scrutiny.checks.filter((check) => check.status === status),
  }));

  const filterTabs = [
    { key: "all", label: `All (${scrutiny.checks.length})` },
    { key: "defect", label: `Defects (${scrutiny.counts.defect})` },
    { key: "warning", label: `Warnings (${scrutiny.counts.warning})` },
    { key: "pass", label: `Passed (${scrutiny.counts.pass})` },
  ];

  return (
    <>
      <PageHeading
        eyebrow="Automated scrutiny"
        title="PIL Procedural Readiness"
        description="A prototype check of filing completeness based on uploaded documents and AI-extracted information. This is not a judicial or legal determination."
        actions={
          <>
            <button
              type="button"
              onClick={() => window.print()}
              className="secondary-button text-xs"
            >
              <Icon name="printer" className="h-4 w-4" />
              Print report
            </button>
            <button
              type="button"
              onClick={() => downloadScrutinyReport({ data })}
              className="secondary-button text-xs"
            >
              <Icon name="download" className="h-4 w-4" />
              Export JSON
            </button>
          </>
        }
      />

      <ScrutinySummary scrutiny={scrutiny} />

      <div className="no-print mt-5 flex flex-wrap items-center gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              filter === tab.key
                ? "border-[#183c67] bg-[#183c67] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className={`mt-5 grid items-start gap-5 ${filter === "all" ? "lg:grid-cols-3" : "grid-cols-1"}`}
      >
        {groups.map((group) => (
          <CheckGroup key={group.status} {...group} />
        ))}
      </div>

      <p className="mt-5 text-xs leading-5 text-slate-500">
        {scrutiny.disclaimer} Warnings do not block this demo workflow; registry
        staff should review all findings. Defects are clearly carried into
        registry review.
      </p>

      <PageActions
        onBack={onBack}
        backLabel="Review extraction"
        onContinue={onContinue}
        continueLabel="Send to Registry Review"
      />
    </>
  );
}
