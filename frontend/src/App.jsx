import { useEffect, useState } from "react";
import { ExtractionScreen } from "./components/ExtractionScreen.jsx";
import { Header } from "./components/Header.jsx";
import { NewPilScreen } from "./components/NewPilScreen.jsx";
import { RegistryScreen } from "./components/RegistryScreen.jsx";
import { ScrutinyScreen } from "./components/ScrutinyScreen.jsx";
import { StepIndicator } from "./components/StepIndicator.jsx";
import { COURTS, validateFiles } from "./utils/filingHelpers.js";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const INITIAL_FORM = {
  petitionerName: "",
  description: "",
  court: COURTS[0],
};

function App() {
  const [health, setHealth] = useState("checking");
  const [stage, setStage] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [mainFile, setMainFile] = useState(null);
  const [supportingFiles, setSupportingFiles] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState(null);
  const [decisionTimestamp, setDecisionTimestamp] = useState("");
  const [reviewerRemarks, setReviewerRemarks] = useState("");
  const [returned, setReturned] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => setHealth(data.status === "ok" ? "ready" : "error"))
      .catch(() => setHealth("error"));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage, decision]);

  async function handleAnalyze(event) {
    event.preventDefault();
    const validationError = validateFiles(mainFile, supportingFiles);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);
    const body = new FormData();
    body.append("mainPetition", mainFile);
    supportingFiles.forEach((file) => body.append("supportingDocuments", file));
    Object.entries(form).forEach(([key, value]) => body.append(key, value));

    try {
      const response = await fetch(`${API_BASE_URL}/api/pil/analyze`, { method: "POST", body });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          payload?.message ||
            "The filing could not be analyzed. Please try again.",
        );
      }
      setAnalysis(payload);
      setDecision(null);
      setDecisionTimestamp("");
      setReturned(false);
      setStage(2);
    } catch (requestError) {
      setError(
        requestError.message ||
          "The filing could not be analyzed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function clearDraft() {
    setForm(INITIAL_FORM);
    setMainFile(null);
    setSupportingFiles([]);
    setError("");
    setReturned(false);
    setReviewerRemarks("");
  }

  function startNewFiling() {
    clearDraft();
    setAnalysis(null);
    setDecision(null);
    setDecisionTimestamp("");
    setStage(1);
  }

  function editReturnedFiling() {
    setDecision(null);
    setDecisionTimestamp("");
    setReturned(true);
    setStage(1);
  }

  function recordDecision(nextDecision) {
    setDecision(nextDecision);
    setDecisionTimestamp(
      new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  }

  function canNavigateToStep(stepNumber) {
    if (decision === "approved") return false;
    if (stepNumber === 1) return true;
    return Boolean(analysis);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f8] text-slate-950">
      <Header
        health={health}
        activeCourt={analysis?.filing?.court}
        hasAnalysis={Boolean(analysis)}
        onReset={startNewFiling}
      />
      <StepIndicator
        current={stage}
        canNavigate={canNavigateToStep}
        onSelectStep={setStage}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {stage === 1 && (
          <NewPilScreen
            form={form}
            setForm={setForm}
            mainFile={mainFile}
            setMainFile={setMainFile}
            supportingFiles={supportingFiles}
            setSupportingFiles={setSupportingFiles}
            onAnalyze={handleAnalyze}
            onClear={clearDraft}
            loading={loading}
            error={error}
            returned={returned}
            reviewerRemarks={reviewerRemarks}
            health={health}
          />
        )}
        {stage === 2 && analysis && (
          <ExtractionScreen
            data={analysis}
            onBack={() => setStage(1)}
            onContinue={() => setStage(3)}
          />
        )}
        {stage === 3 && analysis && (
          <ScrutinyScreen
            data={analysis}
            onBack={() => setStage(2)}
            onContinue={() => setStage(4)}
          />
        )}
        {stage === 4 && analysis && (
          <RegistryScreen
            data={analysis}
            decision={decision}
            reviewerRemarks={reviewerRemarks}
            setReviewerRemarks={setReviewerRemarks}
            decisionTimestamp={decisionTimestamp}
            onApprove={() => recordDecision("approved")}
            onReturn={() => recordDecision("returned")}
            onBack={() => setStage(3)}
            onEdit={editReturnedFiling}
            onStartNew={startNewFiling}
          />
        )}
      </main>
      <footer className="no-print mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>NYAI · PIL Filing & Scrutiny Prototype</span>
          <span>Procedural assistance only · No legal determination</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
