import { useRef, useState } from "react";
import {
  COURTS,
  MAX_SUPPORTING_FILES,
  formatBytes,
  mergeSupportingFiles,
} from "../utils/filingHelpers.js";
import { Alert, PageHeading } from "./FilingUi.jsx";
import { Icon } from "./Icons.jsx";

function FileInput({
  id,
  title,
  description,
  multiple = false,
  files,
  onFiles,
  onRemove,
  maxReached = false,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFiles(fileList) {
    onFiles(Array.from(fileList || []));
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-slate-800">
          {title}
        </label>
        <span className="text-xs text-slate-400">
          {multiple
            ? `Optional · ${files.length}/${MAX_SUPPORTING_FILES}`
            : "Required"}
        </span>
      </div>
      <label
        htmlFor={id}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-5 py-7 text-center transition ${
          isDragging
            ? "border-[#285f99] bg-blue-50/80 ring-2 ring-blue-100"
            : "border-slate-300 bg-slate-50 hover:border-[#285f99] hover:bg-blue-50/50"
        } ${maxReached ? "opacity-75" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
      >
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#285f99] shadow-xs">
          <Icon name="upload" />
        </span>
        <span className="text-sm font-semibold text-slate-700">
          {isDragging
            ? "Drop PDF here"
            : `Choose PDF${multiple ? " files" : ""} or drag and drop`}
        </span>
        <span className="mt-1 text-xs text-slate-500">
          PDF only · maximum 10 MB per file
        </span>
      </label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="application/pdf,.pdf"
        multiple={multiple}
        className="sr-only"
        onChange={(event) => handleFiles(event.target.files)}
      />
      {files.length > 0 && (
        <div className="mt-3 space-y-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-2xs"
            >
              <Icon
                name="document"
                className="h-5 w-5 shrink-0 text-rose-600"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-700">
                  {file.name}
                </p>
                <p className="text-xs text-slate-400">
                  {formatBytes(file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label={`Remove ${file.name}`}
              >
                <Icon name="x" className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
    </div>
  );
}

export function NewPilScreen({
  form,
  setForm,
  mainFile,
  setMainFile,
  supportingFiles,
  setSupportingFiles,
  onAnalyze,
  onClear,
  loading,
  error,
  returned,
  reviewerRemarks,
  health,
}) {
  const [fileNotice, setFileNotice] = useState("");
  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const hasDraft = Boolean(
    form.petitionerName.trim() ||
      form.description.trim() ||
      mainFile ||
      supportingFiles.length,
  );

  function handleSupportingFiles(incoming) {
    const result = mergeSupportingFiles(supportingFiles, incoming);
    setSupportingFiles(result.files);
    setFileNotice(result.notice);
  }

  return (
    <>
      <PageHeading
        eyebrow="PIL filing"
        title="File New PIL"
        description="Provide basic filing information and upload the petition. The system will extract document details and perform an initial procedural scrutiny."
      />
      {health === "error" && (
        <div className="mb-5">
          <Alert tone="warning">
            The backend API is currently unreachable. Ensure the Express server
            is running before analyzing a filing.
          </Alert>
        </div>
      )}
      {returned && (
        <div className="mb-5">
          <Alert tone="info">
            <p className="font-semibold">
              The filing was returned for correction.
            </p>
            {reviewerRemarks?.trim() ? (
              <p className="mt-1">
                <strong>Registry remarks:</strong> {reviewerRemarks}
              </p>
            ) : (
              <p className="mt-1">
                Update the details or documents, then analyze it again before
                resubmitting.
              </p>
            )}
          </Alert>
        </div>
      )}
      {fileNotice && (
        <div className="mb-5">
          <Alert tone="warning">{fileNotice}</Alert>
        </div>
      )}
      {error && (
        <div className="mb-5">
          <Alert>{error}</Alert>
        </div>
      )}
      <form onSubmit={onAnalyze} className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="font-semibold text-slate-900">
              Basic filing details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              These details provide context; the uploaded documents remain the
              source for AI extraction.
            </p>
          </div>
          <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Petitioner name{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </span>
              <input
                value={form.petitionerName}
                onChange={update("petitionerName")}
                placeholder="Name of petitioner or organization"
                className="form-control"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Court
              </span>
              <select
                value={form.court}
                onChange={update("court")}
                className="form-control"
                required
              >
                {COURTS.map((court) => (
                  <option key={court}>{court}</option>
                ))}
              </select>
            </label>
            <label className="block lg:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Short description
              </span>
              <textarea
                value={form.description}
                onChange={update("description")}
                rows="3"
                placeholder="Briefly describe the public issue raised in this filing"
                className="form-control resize-y"
              />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="font-semibold text-slate-900">Filing documents</h2>
            <p className="mt-1 text-sm text-slate-500">
              Documents are processed in memory for this prototype and are not
              permanently stored.
            </p>
          </div>
          <div className="grid gap-8 p-5 sm:p-6 lg:grid-cols-2">
            <FileInput
              id="main-petition"
              title="Main Petition"
              description="Upload the primary PIL petition as a text-readable PDF."
              files={mainFile ? [mainFile] : []}
              onFiles={(files) => {
                setFileNotice("");
                setMainFile(files[0] || null);
              }}
              onRemove={() => setMainFile(null)}
            />
            <FileInput
              id="supporting-documents"
              title="Supporting Documents"
              description="Add affidavits, annexures, representations, or other supporting PDFs."
              multiple
              files={supportingFiles}
              maxReached={supportingFiles.length >= MAX_SUPPORTING_FILES}
              onFiles={handleSupportingFiles}
              onRemove={(index) => {
                setFileNotice("");
                setSupportingFiles((current) =>
                  current.filter((_, fileIndex) => fileIndex !== index),
                );
              }}
            />
          </div>
        </section>

        <div className="flex flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <p className="max-w-2xl text-xs leading-5 text-slate-500">
            Automated analysis assists administrative review only. It does not
            determine legal validity, merits, or whether the PIL should succeed.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {hasDraft && !loading && (
              <button
                type="button"
                onClick={() => {
                  setFileNotice("");
                  onClear();
                }}
                className="secondary-button"
              >
                Clear form
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="primary-button min-w-44 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Analyzing filing...
                </>
              ) : (
                <>
                  Analyze Filing
                  <Icon name="arrow" className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
        {loading && (
          <p className="text-center text-sm font-medium text-[#285f99] sm:text-right">
            Extracting text and running procedural scrutiny checks...
          </p>
        )}
      </form>
    </>
  );
}
