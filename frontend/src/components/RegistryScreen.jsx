import { downloadScrutinyReport } from "../utils/filingHelpers.js";
import {
  Alert,
  DocumentsList,
  PageHeading,
  ScrutinySummary,
} from "./FilingUi.jsx";
import { Icon } from "./Icons.jsx";

function Workflow({ data, reviewerRemarks, decisionTimestamp, onStartNew }) {
  const stages = [
    ["Filed", "done"],
    ["Automated Scrutiny", "done"],
    ["Registry Review", "done"],
    ["Preliminary Hearing", "active"],
    ["Notice", "pending"],
    ["Respondent Reply", "pending"],
    ["Further Hearing", "pending"],
    ["Final Order", "pending"],
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-emerald-200 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
              Registry approved
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">
              PIL Workflow Progression
            </h2>
          </div>
          <div className="text-xs text-slate-500">
            <p className="font-medium text-slate-700">
              {data.filing.court || "Selected Court"}
            </p>
            {decisionTimestamp && <p>Recorded: {decisionTimestamp}</p>}
          </div>
        </div>
        <ol className="grid gap-0 p-5 sm:p-6 md:grid-cols-4 lg:grid-cols-8">
          {stages.map(([label, status], index) => (
            <li
              key={label}
              className="relative flex gap-3 pb-5 last:pb-0 md:block md:pb-0 md:text-center"
            >
              {index < stages.length - 1 && (
                <span
                  className={`absolute left-3 top-6 h-[calc(100%-1.5rem)] w-px md:left-[calc(50%+12px)] md:top-3 md:h-px md:w-[calc(100%-24px)] ${
                    status === "done" ? "bg-emerald-500" : "bg-slate-200"
                  }`}
                />
              )}
              <span
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 md:mx-auto ${
                  status === "done"
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : status === "active"
                      ? "border-[#285f99] bg-[#285f99] text-white ring-4 ring-blue-100"
                      : "border-slate-300 bg-white text-slate-300"
                }`}
              >
                {status === "done" ? (
                  <Icon name="check" className="h-3.5 w-3.5" />
                ) : status === "active" ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                )}
              </span>
              <p
                className={`pt-0.5 text-xs font-semibold leading-4 md:mt-3 md:px-1 ${
                  status === "done"
                    ? "text-emerald-700"
                    : status === "active"
                      ? "text-[#183c67]"
                      : "text-slate-400"
                }`}
              >
                {label}
              </p>
            </li>
          ))}
        </ol>
        <div className="border-t border-slate-100 bg-emerald-50/60 px-5 py-4 text-sm text-emerald-900 sm:px-6">
          The filing for{" "}
          <strong>
            {data.extraction.petitioner?.name || "the petitioner"}
          </strong>{" "}
          has moved to <strong>Preliminary Hearing</strong>. Later stages are
          shown for workflow demonstration only.
        </div>
      </section>

      {reviewerRemarks?.trim() && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Recorded registry remarks
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            {reviewerRemarks}
          </p>
        </section>
      )}

      <div className="no-print flex flex-col justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="secondary-button"
          >
            <Icon name="printer" className="h-4 w-4" />
            Print summary
          </button>
          <button
            type="button"
            onClick={() =>
              downloadScrutinyReport({
                data,
                decision: "approved",
                reviewerRemarks,
              })
            }
            className="secondary-button"
          >
            <Icon name="download" className="h-4 w-4" />
            Download record
          </button>
        </div>
        <button type="button" onClick={onStartNew} className="primary-button">
          <Icon name="refresh" className="h-4 w-4" />
          Start New Filing
        </button>
      </div>
    </div>
  );
}

export function RegistryScreen({
  data,
  decision,
  reviewerRemarks,
  setReviewerRemarks,
  decisionTimestamp,
  onApprove,
  onReturn,
  onBack,
  onEdit,
  onStartNew,
}) {
  const issues = data.scrutiny.checks.filter(
    (check) => check.status !== "pass",
  );
  const defectCount = data.scrutiny.counts.defect;

  if (decision === "approved") {
    return (
      <>
        <PageHeading
          eyebrow="Registry action recorded"
          title="Filing Approved"
          description="The mock registry review is complete. The filing has advanced to the next procedural stage."
        />
        <Workflow
          data={data}
          reviewerRemarks={reviewerRemarks}
          decisionTimestamp={decisionTimestamp}
          onStartNew={onStartNew}
        />
      </>
    );
  }

  if (decision === "returned") {
    return (
      <>
        <PageHeading
          eyebrow="Registry action recorded"
          title="Returned for Correction"
          description="The mock registry has returned this filing so the petitioner can address the identified procedural issues."
        />
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-600 text-white">
              <Icon name="warning" />
            </span>
            <div>
              <h2 className="font-semibold text-amber-950">
                Correction requested
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-900">
                Review the warnings and defects, replace or add documents as
                needed, and run automated scrutiny again before resubmitting.
              </p>
              {reviewerRemarks.trim() && (
                <div className="mt-3 rounded-lg border border-amber-200 bg-white/80 px-4 py-3 text-sm text-amber-950">
                  <span className="font-semibold">Reviewer remarks: </span>
                  {reviewerRemarks}
                </div>
              )}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onEdit}
              className="secondary-button border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
            >
              Edit filing and documents
            </button>
            <button
              type="button"
              onClick={() =>
                downloadScrutinyReport({
                  data,
                  decision: "returned",
                  reviewerRemarks,
                })
              }
              className="secondary-button border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
            >
              <Icon name="download" className="h-4 w-4" />
              Download defect memo
            </button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="Mock registry desk"
        title="Registry Review"
        description="Review the extracted case overview, documents, and automated procedural findings before recording a registry action."
      />

      {defectCount > 0 && (
        <div className="mb-5">
          <Alert tone="warning">
            {defectCount} blocking defect{defectCount === 1 ? " is" : "s are"}{" "}
            still open. Returning the filing for correction is recommended
            unless a registry officer explicitly waives or notes an exception.
          </Alert>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="mb-3 font-semibold text-slate-900">Case summary</h2>
            <p className="text-sm leading-6 text-slate-600">
              {data.extraction.caseSummary}
            </p>
            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Petitioner
                </p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {data.extraction.petitioner.name || "Not detected"}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Court
                </p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {data.filing.court || "Not selected"}
                </p>
              </div>
            </div>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="mb-4 font-semibold text-slate-900">
              Documents ({data.documents.length})
            </h2>
            <DocumentsList documents={data.documents} />
          </section>
        </div>

        <div className="space-y-5">
          <ScrutinySummary scrutiny={data.scrutiny} compact />
          <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-slate-900">
                Issues for review ({issues.length})
              </h2>
            </div>
            <div className="divide-y divide-slate-100 px-5">
              {issues.length ? (
                issues.map((check) => (
                  <div key={check.id} className="flex gap-3 py-3.5">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        check.status === "defect"
                          ? "bg-rose-500"
                          : "bg-amber-500"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-slate-800">
                          {check.title}
                        </p>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            check.status === "defect"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {check.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">
                        {check.message}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-4 text-sm text-slate-500">
                  No warnings or defects were detected.
                </p>
              )}
            </div>
          </section>

          <section className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-800">
                Registry reviewer remarks{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </span>
              <textarea
                value={reviewerRemarks}
                onChange={(event) => setReviewerRemarks(event.target.value)}
                rows="3"
                placeholder="Note defect clarifications, waiver reasons, or instructions for the petitioner"
                className="form-control resize-y"
              />
            </label>
          </section>
        </div>
      </div>

      <div className="no-print mt-7 flex flex-col justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
        <button type="button" onClick={onBack} className="secondary-button">
          Back to scrutiny
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onReturn}
            className="secondary-button border-amber-300 text-amber-800 hover:bg-amber-50"
          >
            Return for Correction
          </button>
          <button
            type="button"
            onClick={onApprove}
            className="primary-button bg-emerald-700 hover:bg-emerald-800"
          >
            Approve Filing
            <Icon name="check" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}
