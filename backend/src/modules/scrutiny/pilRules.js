const result = (id, title, status, message, source = null) => ({
  id,
  title,
  status,
  message,
  source,
});

function normalizeReference(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildReferencePatterns(reference) {
  const normalized = normalizeReference(reference);
  if (!normalized) return [];

  const identifier = normalized.replace(/^annexure/, "").replace(/^annex/, "");
  const formatChunked = (token) =>
    token
      .replace(/([a-z])([0-9])/g, "$1[\\s._-]*$2")
      .replace(/([0-9])([a-z])/g, "$1[\\s._-]*$2");

  const patterns = [];
  if (normalized.startsWith("annex")) {
    patterns.push(
      new RegExp(`(?:^|[^a-z0-9])annex(?:ure)?[\\s._-]*${formatChunked(identifier)}(?:$|[^a-z0-9])`, "i"),
    );
  } else {
    patterns.push(
      new RegExp(`(?:^|[^a-z0-9])${formatChunked(normalized)}(?:$|[^a-z0-9])`, "i"),
    );
  }

  if (identifier.length >= 2 && identifier !== normalized) {
    patterns.push(
      new RegExp(`(?:^|[^a-z0-9])${formatChunked(identifier)}(?:$|[^a-z0-9])`, "i"),
    );
  }

  return patterns;
}

function deduplicateReferences(references) {
  const seen = new Set();
  const unique = [];

  for (const reference of references || []) {
    const trimmed = String(reference || "").trim();
    const key = normalizeReference(trimmed);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(trimmed);
  }

  return unique;
}

function findMissingAnnexures(references, documents) {
  const supportingDocuments = documents.slice(1);
  if (!supportingDocuments.length) {
    return [...references];
  }

  const documentEvidence = supportingDocuments
    .map((document) => `${document.filename || ""} ${(document.text || "").slice(0, 8000)}`)
    .join("\n");

  return references.filter((reference) => {
    const patterns = buildReferencePatterns(reference);
    if (!patterns.length) return false;
    return !patterns.some((pattern) => pattern.test(documentEvidence));
  });
}

function describesMissingAnnexure(inconsistency, missingAnnexures) {
  const rawText = `${inconsistency.type || ""} ${inconsistency.description || ""}`;
  if (!/\bannex(?:ure)?\b/i.test(rawText)) {
    return false;
  }

  return missingAnnexures.some((reference) => {
    const patterns = buildReferencePatterns(reference);
    return patterns.some((pattern) => pattern.test(rawText));
  });
}

export function scrutinizePil({ extraction, documents, hasMainPetition }) {
  const checks = [];

  checks.push(
    hasMainPetition
      ? result("main-petition", "Main petition document", "pass", "A main PIL petition PDF was uploaded.", documents[0]?.filename)
      : result("main-petition", "Main petition document", "defect", "A main PIL petition PDF is required."),
  );

  checks.push(
    extraction.petitioner.detailsFound
      ? result("petitioner", "Petitioner details", "pass", `Petitioner identified as ${extraction.petitioner.name || "named in the filing"}.`, "AI extraction and filing form")
      : result("petitioner", "Petitioner details", "defect", "Petitioner information was not detected.", "Uploaded documents"),
  );

  checks.push(
    extraction.respondents.length
      ? result("respondents", "Respondents", "pass", `${extraction.respondents.length} respondent${extraction.respondents.length === 1 ? " was" : "s were"} identified.`, "AI extraction")
      : result("respondents", "Respondents", "defect", "No respondent was identified in the filing.", "Uploaded documents"),
  );

  checks.push(
    extraction.causeOfAction
      ? result("cause", "Cause of action", "pass", "A cause of action appears to be described.", "AI extraction")
      : result("cause", "Cause of action", "defect", "The cause of action was not clearly detected.", "Uploaded documents"),
  );

  checks.push(
    extraction.publicIssue && extraction.publicInjuryOrImpact
      ? result("public-impact", "Public issue and impact", "pass", "The filing describes a public issue and its stated impact.", "AI extraction")
      : result("public-impact", "Public issue and impact", "warning", "The public issue or wider public impact is not clearly explained.", "Uploaded documents"),
  );

  checks.push(
    extraction.prayerOrRelief
      ? result("prayer", "Prayer or relief", "pass", "Requested relief appears in the filing.", "AI extraction")
      : result("prayer", "Prayer or relief", "defect", "A prayer or requested relief was not detected.", "Uploaded documents"),
  );

  checks.push(
    extraction.personalInterestDisclosure
      ? result("interest-disclosure", "Personal-interest disclosure", "pass", "A personal-interest disclosure appears in the filing.", "AI extraction")
      : result("interest-disclosure", "Personal-interest disclosure", "warning", "A personal-interest disclosure was not clearly detected.", "Uploaded documents"),
  );

  checks.push(
    extraction.apparentAffidavitPresent
      ? result("affidavit", "Supporting affidavit", "pass", "A supporting affidavit appears to be present.", "AI extraction")
      : result("affidavit", "Supporting affidavit", "warning", "A supporting affidavit was not clearly detected.", "Uploaded documents"),
  );

  const referencedAnnexures = deduplicateReferences(extraction.annexuresReferenced);
  const missingAnnexures = findMissingAnnexures(referencedAnnexures, documents);
  const matchedAnnexures = referencedAnnexures.filter((ref) => !missingAnnexures.includes(ref));

  if (!referencedAnnexures.length) {
    checks.push(result("annexures", "Referenced annexures", "warning", "No annexure references were detected.", "AI extraction"));
  } else if (missingAnnexures.length) {
    checks.push(
      result(
        "annexures",
        "Referenced annexures",
        "warning",
        `Referenced annexure${missingAnnexures.length === 1 ? "" : "s"} not matched to the uploads: ${missingAnnexures.join(", ")}.`,
        "Uploaded filenames and document text",
      ),
    );
  } else {
    checks.push(result("annexures", "Referenced annexures", "pass", "Detected annexure references could be matched to the uploaded material.", "Uploaded filenames and document text"));
  }

  const inconsistencies = extraction.inconsistencies.filter(
    (inconsistency) => !describesMissingAnnexure(inconsistency, missingAnnexures),
  );

  if (inconsistencies.length) {
    inconsistencies.forEach((inconsistency, index) => {
      checks.push(
        result(
          `inconsistency-${index + 1}`,
          `Possible ${inconsistency.type}`,
          "warning",
          inconsistency.description,
          inconsistency.source,
        ),
      );
    });
  } else {
    checks.push(result("inconsistencies", "Internal consistency", "pass", "No apparent name or date conflicts were surfaced by the automated review.", "AI extraction"));
  }

  const counts = checks.reduce(
    (totals, check) => ({ ...totals, [check.status]: totals[check.status] + 1 }),
    { pass: 0, warning: 0, defect: 0 },
  );

  return {
    overallStatus: counts.defect ? "needs_correction" : "ready_for_registry_review",
    checks,
    counts,
    annexureSummary: {
      referenced: referencedAnnexures,
      matched: matchedAnnexures,
      missing: missingAnnexures,
    },
    disclaimer: "Automated scrutiny supports procedural review only and is not a determination of legal validity or merits.",
  };
}
