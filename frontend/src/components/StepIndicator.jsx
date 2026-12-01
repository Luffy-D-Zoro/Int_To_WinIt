import { STEPS } from "../utils/filingHelpers.js";
import { Icon } from "./Icons.jsx";

export function StepIndicator({ current, canNavigate, onSelectStep }) {
  return (
    <nav
      aria-label="Filing progress"
      className="no-print border-b border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6 lg:px-8">
        <ol className="flex min-w-[650px] items-center py-3.5">
          {STEPS.map((step, index) => {
            const stepNumber = index + 1;
            const complete = stepNumber < current;
            const active = stepNumber === current;
            const clickable = canNavigate(stepNumber) && !active;

            const content = (
              <>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition ${
                    complete
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : active
                        ? "border-[#183c67] bg-[#183c67] text-white"
                        : "border-slate-300 bg-white text-slate-400"
                  }`}
                >
                  {complete ? <Icon name="check" className="h-4 w-4" /> : stepNumber}
                </span>
                <span
                  className={`whitespace-nowrap text-sm font-medium transition ${
                    active
                      ? "text-slate-950"
                      : complete
                        ? "text-emerald-700"
                        : clickable
                          ? "text-slate-600 group-hover:text-slate-900"
                          : "text-slate-400"
                  }`}
                >
                  {step}
                </span>
              </>
            );

            return (
              <li key={step} className="flex flex-1 items-center last:flex-none">
                {clickable ? (
                  <button
                    type="button"
                    onClick={() => onSelectStep(stepNumber)}
                    className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition hover:bg-slate-50"
                  >
                    {content}
                  </button>
                ) : (
                  <div
                    className="flex items-center gap-2.5 px-1.5 py-1"
                    aria-current={active ? "step" : undefined}
                  >
                    {content}
                  </div>
                )}
                {index < STEPS.length - 1 && (
                  <span
                    className={`mx-4 h-px flex-1 ${
                      complete ? "bg-emerald-400" : "bg-slate-200"
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
