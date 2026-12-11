import { Icon } from "./Icons.jsx";

export function Header({ health, activeCourt, hasAnalysis, onReset }) {
  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#183c67] text-white shadow-xs">
            <Icon name="scale" className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#183c67]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#183c67]">
                NYAI
              </span>
              <p className="truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                Public Interest Litigation Portal
              </p>
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">
              AI-assisted filing and procedural registry scrutiny
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {hasAnalysis && activeCourt && (
            <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:inline-flex">
              {activeCourt}
            </span>
          )}
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
            <span
              className={`h-2 w-2 rounded-full ${
                health === "ready"
                  ? "bg-emerald-500"
                  : health === "error"
                    ? "bg-rose-500"
                    : "animate-pulse bg-amber-500"
              }`}
            />
            <span className="hidden sm:inline">
              {health === "ready"
                ? "System online"
                : health === "error"
                  ? "API unavailable"
                  : "Connecting"}
            </span>
          </div>
          {hasAnalysis && (
            <button
              type="button"
              onClick={onReset}
              className="secondary-button min-h-0 px-3 py-1.5 text-xs"
              title="Start a new PIL filing"
            >
              <Icon name="refresh" className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Filing</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
