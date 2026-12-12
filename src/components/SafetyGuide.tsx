import { useEffect, useState } from 'react';
import { ArrowRight, CheckSquare, RotateCcw, ShieldCheck, Square } from 'lucide-react';
import { SAFETY_TOPICS, VERIFICATION_CHECKLIST } from '../data/samples.ts';
import type { AppView } from './Navbar.tsx';

interface SafetyGuideProps {
  onNavigate: (view: AppView) => void;
}

const STORAGE_KEY = 'jobshield_safety_checklist_v1';

export function SafetyGuide({ onNavigate }: SafetyGuideProps) {
  const [checkedItems, setCheckedItems] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedItems]);

  const toggleItem = (idx: number) => {
    setCheckedItems((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const resetChecklist = () => {
    setCheckedItems([]);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col gap-6 border-b border-slate-800/90 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-blue-400">Candidate Defense Playbook</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-slate-50 sm:text-4xl text-balance">
            Job Scam Prevention &amp; Verification Guide
          </h1>
          <p className="mt-3 text-base text-slate-300">
            Practical guidelines for recognizing fraudulent offers, avoiding advance-fee traps, protecting your identity, and verifying employers independently.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0 lg:self-auto"
        >
          <span>Scan a Suspicious Offer</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Five Safety Topics */}
        <div className="space-y-6 lg:col-span-8">
          {SAFETY_TOPICS.map((topic) => (
            <article
              key={topic.id}
              className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-6 sm:p-7"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm font-semibold text-blue-400 tabular-nums">
                  {topic.number}.
                </span>
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  {topic.title}
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                {topic.summary}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-800/80 pt-5 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-amber-300">
                    Common Warning Signs
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-slate-300">
                    {topic.warningSigns.map((sign) => (
                      <li key={sign} className="leading-relaxed">
                        • {sign}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-emerald-300">
                    Protective Actions
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-slate-300">
                    {topic.actionSteps.map((step) => (
                      <li key={step} className="leading-relaxed">
                        • {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Interactive Pre-Reply Checklist */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-slate-800/90 bg-[#0D1424] p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-400 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-slate-50">
                  Pre-Reply Checklist
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {checkedItems.length}/{VERIFICATION_CHECKLIST.length}
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-400">
              Complete these checks before replying to an unfamiliar recruiter or sending any personal documents.
            </p>

            <div className="mt-5 space-y-2.5">
              {VERIFICATION_CHECKLIST.map((item, idx) => {
                const isChecked = checkedItems.includes(idx);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(idx)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors ${
                      isChecked
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                        : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                        aria-hidden="true"
                      />
                    )}
                    <span className="leading-relaxed">{item}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={resetChecklist}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Checklist</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
              >
                Open Scanner →
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
