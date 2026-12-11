export const STEPS = [
  "New PIL",
  "AI Extraction",
  "Procedural Scrutiny",
  "Registry Review",
];

export const COURTS = [
  "Supreme Court of India",
  "High Court of Delhi",
  "High Court of Bombay",
  "High Court of Karnataka",
];

export const MAX_SUPPORTING_FILES = 4;
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isPdfFile(file) {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export function validateFiles(mainFile, supportingFiles) {
  if (!mainFile) return "Please upload the main PIL petition PDF.";
  const files = [mainFile, ...supportingFiles];
  if (files.length > 1 + MAX_SUPPORTING_FILES) {
    return "Upload no more than 5 PDF files.";
  }

  const unsupported = files.find((file) => !isPdfFile(file));
  if (unsupported) {
    return `${unsupported.name} is not a PDF. Upload PDF files only.`;
  }

  const empty = files.find((file) => file.size === 0);
  if (empty) {
    return `${empty.name} is empty (0 bytes). Upload a valid text-readable PDF.`;
  }

  const oversized = files.find((file) => file.size > MAX_FILE_SIZE_BYTES);
  if (oversized) {
    return `${oversized.name} is larger than the 10 MB limit.`;
  }

  return null;
}

export function mergeSupportingFiles(currentFiles, incomingFiles) {
  const next = [...currentFiles];
  const skippedDuplicates = [];
  let reachedLimit = false;

  for (const file of incomingFiles) {
    const duplicate = next.some(
      (existing) => existing.name === file.name && existing.size === file.size,
    );
    if (duplicate) {
      skippedDuplicates.push(file.name);
      continue;
    }

    if (next.length >= MAX_SUPPORTING_FILES) {
      reachedLimit = true;
      break;
    }

    next.push(file);
  }

  const notices = [];
  if (skippedDuplicates.length) {
    notices.push(`Skipped duplicate file${skippedDuplicates.length > 1 ? "s" : ""}: ${skippedDuplicates.join(", ")}.`);
  }
  if (reachedLimit) {
    notices.push(`Supporting documents are limited to ${MAX_SUPPORTING_FILES} PDFs.`);
  }

  return {
    files: next,
    notice: notices.join(" "),
  };
}

export function isAnnexureMatched(reference, scrutiny) {
  const summary = scrutiny?.annexureSummary;
  if (!summary) return null;
  if (summary.missing?.includes(reference)) return false;
  if (summary.matched?.includes(reference)) return true;
  return null;
}

export function buildCaseSummaryText(data) {
  const { filing, extraction, scrutiny } = data;
  const lines = [
    "NYAI — PIL FILING & SCRUTINY SUMMARY",
    `Court: ${filing.court || "Not selected"}`,
    `Petitioner: ${extraction.petitioner?.name || "Not detected"}`,
    `Respondents: ${extraction.respondents?.length ? extraction.respondents.join("; ") : "Not detected"}`,
    "",
    "Case Summary:",
    extraction.caseSummary || "Not extracted",
    "",
    `Public Issue: ${extraction.publicIssue || "Not found"}`,
    `Cause of Action: ${extraction.causeOfAction || "Not found"}`,
    `Prayer / Relief: ${extraction.prayerOrRelief || "Not found"}`,
    "",
    `Procedural Status: ${scrutiny.overallStatus === "ready_for_registry_review" ? "READY FOR REGISTRY REVIEW" : "NEEDS CORRECTION"}`,
    `Checks: ${scrutiny.counts.pass} passed, ${scrutiny.counts.warning} warnings, ${scrutiny.counts.defect} defects`,
  ];

  return lines.join("\n");
}

export function downloadScrutinyReport({ data, decision = null, reviewerRemarks = "" }) {
  const report = {
    generatedAt: new Date().toISOString(),
    portal: "NYAI PIL Filing & Scrutiny Assistant",
    decision: decision || "pending_review",
    reviewerRemarks: reviewerRemarks.trim() || null,
    ...data,
  };

  const blob = new Blob([JSON.stringify(report, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = (data.extraction?.petitioner?.name || "pil-filing")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  link.href = url;
  link.download = `${slug || "pil-filing"}-scrutiny-report.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
