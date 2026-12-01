import assert from "node:assert/strict";
import test from "node:test";
import { scrutinizePil } from "./pilRules.js";

const completeExtraction = {
  petitioner: { name: "Asha Rao", detailsFound: true },
  respondents: ["State of Example"],
  caseSummary: "A public infrastructure filing.",
  publicIssue: "Unsafe public infrastructure",
  causeOfAction: "A representation received no response.",
  publicInjuryOrImpact: "The issue affects residents across the district.",
  prayerOrRelief: "Direct the authority to inspect the infrastructure.",
  personalInterestDisclosure: "The petitioner has no personal interest.",
  importantDates: [],
  actsOrSectionsMentioned: [],
  annexuresReferenced: ["Annexure P-1"],
  apparentAffidavitPresent: true,
  inconsistencies: [],
};

const documents = [
  {
    filename: "main-petition.pdf",
    text: "Public interest petition referring to Annexure P-1.",
  },
  {
    filename: "Annexure-P1.pdf",
    text: "Supporting representation.",
  },
];

test("marks a procedurally complete prototype filing ready for registry review", () => {
  const scrutiny = scrutinizePil({
    extraction: completeExtraction,
    documents,
    hasMainPetition: true,
  });

  assert.equal(scrutiny.overallStatus, "ready_for_registry_review");
  assert.equal(scrutiny.counts.defect, 0);
  assert.ok(scrutiny.checks.every((check) => check.status === "pass"));
});

test("marks missing core fields as defects and unmatched annexures as warnings", () => {
  const scrutiny = scrutinizePil({
    extraction: {
      ...completeExtraction,
      petitioner: { name: null, detailsFound: false },
      respondents: [],
      causeOfAction: null,
      prayerOrRelief: null,
      annexuresReferenced: ["Annexure P-7"],
    },
    documents,
    hasMainPetition: true,
  });

  assert.equal(scrutiny.overallStatus, "needs_correction");
  assert.ok(scrutiny.counts.defect >= 4);
  assert.equal(scrutiny.checks.find((check) => check.id === "annexures").status, "warning");
});

test("keeps a filing ready and reports one warning when a referenced annexure is missing", () => {
  const scrutiny = scrutinizePil({
    extraction: {
      ...completeExtraction,
      annexuresReferenced: ["Annexure P-7"],
      inconsistencies: [
        {
          type: "Missing Annexure",
          description: "Annexure P-7 is referenced but was not found in the uploaded documents.",
          source: "main-petition.pdf",
        },
      ],
    },
    documents,
    hasMainPetition: true,
  });

  const warnings = scrutiny.checks.filter((check) => check.status === "warning");

  assert.equal(scrutiny.overallStatus, "ready_for_registry_review");
  assert.equal(scrutiny.counts.defect, 0);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].id, "annexures");
  assert.deepEqual(scrutiny.annexureSummary, {
    referenced: ["Annexure P-7"],
    matched: [],
    missing: ["Annexure P-7"],
  });
});

test("does not match Annexure P-1 against Annexure-P10.pdf or unrelated text", () => {
  const scrutiny = scrutinizePil({
    extraction: {
      ...completeExtraction,
      annexuresReferenced: ["Annexure P-1", "Annexure P1", "Annexure P-10"],
    },
    documents: [
      { filename: "main-petition.pdf", text: "Step 1 background and Annexure P-1." },
      { filename: "Annexure-P10.pdf", text: "Supporting material for Annexure P-10 only." },
    ],
    hasMainPetition: true,
  });

  const annexureCheck = scrutiny.checks.find((check) => check.id === "annexures");

  assert.equal(annexureCheck.status, "warning");
  assert.deepEqual(scrutiny.annexureSummary, {
    referenced: ["Annexure P-1", "Annexure P-10"],
    matched: ["Annexure P-10"],
    missing: ["Annexure P-1"],
  });
});

test("reports missing main petition as defect and optional omissions as warnings", () => {
  const scrutiny = scrutinizePil({
    extraction: {
      ...completeExtraction,
      publicIssue: null,
      personalInterestDisclosure: null,
      apparentAffidavitPresent: false,
      inconsistencies: [
        {
          type: "Date conflict",
          description: "Petition cites 2024-05-01 whereas affidavit cites 2024-06-01.",
          source: "main-petition.pdf",
        },
      ],
    },
    documents,
    hasMainPetition: false,
  });

  assert.equal(scrutiny.overallStatus, "needs_correction");
  assert.equal(scrutiny.counts.defect, 1);
  assert.equal(scrutiny.counts.warning, 4);
  assert.equal(scrutiny.checks.find((check) => check.id === "main-petition").status, "defect");
  assert.equal(scrutiny.checks.find((check) => check.id === "inconsistency-1").status, "warning");
});
