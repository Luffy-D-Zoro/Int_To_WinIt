import { useState } from "react";
import {
  buildCaseSummaryText,
  isAnnexureMatched,
} from "../utils/filingHelpers.js";
import {
  Alert,
  DetailCard,
  DocumentsList,
  PageActions,
  PageHeading,
  PillList,
} from "./FilingUi.jsx";
import { Icon } from "./Icons.jsx";

function AnnexurePills({ references, scrutiny }) {
  if (!references?.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {references.map((reference) => {
        const matched = isAnnexureMatched(reference, scrutiny);
        const pillClass =
          matched === true
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : matched === false
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-slate-200 bg-slate-50 text-slate-700";

        return (
          <span
            key={reference}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${pillClass}`}
          >
            {matched === true && <Icon name="check" className="h-3 w-3" />}
            {matched === false && <Icon name="warning" className="h-3 w-3" />}
            <span>{reference}</span>
            {matched !== null && (
              <span className="text-[10px] font-semibold uppercase opacity-75">
                {matched ? "matched" : "unmatched"}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function ExtractionScreen({ data, onBack, onContinue }) {
  const [copied, setCopied] = useState(false);
  const extraction = data.extraction;

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(buildCaseSummaryText(data));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Document analysis complete"
        title="AI Extraction"
        description="Review the extracted details below before moving to procedural scrutiny. Missing information is intentionally left blank rather than inferred."
        actions={
          <button
            type="button"
            onClick={handleCopySummary}
            className="secondary-button text-xs"
          >
            <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
            {copied ? "Summary copied" : "Copy summary"}
          </button>
        }
      />
      <div className="mb-6">
        <Alert tone="info">
          AI-extracted details — review before proceeding. The original filing
          documents remain authoritative.
        </Alert>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <DetailCard label="Case summary" wide>
          {extraction.caseSummary}
        </DetailCard>
        <DetailCard label="Petitioner">{extraction.petitioner.name}</DetailCard>
        <DetailCard label="Respondents">
          {extraction.respondents.length ? (
            <ul className="space-y-1">
              {extraction.respondents.map((respondent) => (
                <li key={respondent}>• {respondent}</li>
              ))}
            </ul>
          ) : null}
        </DetailCard>
        <DetailCard label="Public issue">{extraction.publicIssue}</DetailCard>
        <DetailCard label="Cause of action">
          {extraction.causeOfAction}
        </DetailCard>
        <DetailCard label="Public injury or impact">
          {extraction.publicInjuryOrImpact}
        </DetailCard>
        <DetailCard label="Prayer / relief">
          {extraction.prayerOrRelief}
        </DetailCard>
        <DetailCard label="Personal-interest disclosure" wide>
          {extraction.personalInterestDisclosure}
        </DetailCard>
        <DetailCard label="Important dates" wide>
          {extraction.importantDates.length ? (
            <div className="space-y-3">
              {extraction.importantDates.map((item, index) => (
                <div key={`${item.date}-${index}`} className="flex gap-3">
                  <Icon
                    name="clock"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#285f99]"
                  />
                  <div>
                    <span className="font-semibold text-slate-800">
                      {item.date}
                    </span>{" "}
                    — {item.event}
                    <p className="text-xs text-slate-400">
                      {item.sourceDocument}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </DetailCard>
        <DetailCard label="Acts / sections mentioned">
          <PillList values={extraction.actsOrSectionsMentioned} />
        </DetailCard>
        <DetailCard label="Annexures referenced">
          <AnnexurePills
            references={extraction.annexuresReferenced}
            scrutiny={data.scrutiny}
          />
        </DetailCard>
        <DetailCard label="Documents analyzed" wide>
          <DocumentsList documents={data.documents} />
        </DetailCard>
      </div>
      <PageActions
        onBack={onBack}
        backLabel="Back to filing"
        onContinue={onContinue}
        continueLabel="View Procedural Scrutiny"
      />
    </>
  );
}
