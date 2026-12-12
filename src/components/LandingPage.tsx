import { useState } from 'react';
import {
  ArrowRight,
  FileText,
  Lock,
  SearchCheck,
  ShieldCheck,
} from 'lucide-react';
import type { AppView } from './Navbar.tsx';

interface LandingPageProps {
  onNavigate: (view: AppView) => void;
}

const MECHANISM_ITEMS = [
  {
    index: '01',
    title: 'Context-Aware NLP',
    detail: 'Evaluates full offer context instead of blindly flagging remote or well-paid roles.',
  },
  {
    index: '02',
    title: 'Calibrated 0–100 Score',
    detail: 'Separates benign inquiries from medium and high-risk recruitment fraud patterns.',
  },
  {
    index: '03',
    title: 'Explainable Findings',
    detail: 'Lists concrete red flags, suspicious keywords, and tailored verification actions.',
  },
  {
    index: '04',
    title: 'Persistent Audit Log',
    detail: 'Saves every analyzed message in SQLite with instant PDF and plain-text export.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01. Submit the recruitment message',
    description:
      'Paste a suspicious job description, email thread, WhatsApp outreach, or recruiter message into the scanner and pick the communication channel.',
  },
  {
    step: '02. AI inspects linguistic and financial clues',
    description:
      'Google Gemini examines payment requests, urgency cues, domain mismatches, off-platform interview shifts, and premature identity harvesting.',
  },
  {
    step: '03. Review red flags and verify safely',
    description:
      'Read the plain-English explanation, inspect flagged keywords, and follow practical next steps before sharing personal data or replying.',
  },
];

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [safetyImgFailed, setSafetyImgFailed] = useState(false);

  return (
    <div className="bg-[#070B14] text-slate-100">
      {/* Hero Split */}
      <section className="border-b border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-blue-400">
                Recruitment Fraud Intelligence
              </p>
              <h1
                className="mt-4 font-display font-semibold tracking-tight text-slate-50 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', lineHeight: 1.08 }}
              >
                Don&apos;t Let Fake Jobs Steal Your Future.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                JobShield AI inspects job offers, recruiter emails, and chat outreach to expose advance-fee traps, identity phishing, and spoofed hiring pipelines before you reply.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('scanner')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500 active:bg-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span>Scan a Job Offer</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('safety')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white underline-offset-4 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm py-2"
                >
                  Explore Safety Guide
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                <span>Supports Email, WhatsApp, Telegram &amp; Offer Letters</span>
                <span aria-hidden="true">·</span>
                <span>Explains reasoning &amp; verification limits</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-800 bg-[#0D1424]">
                {!heroImgFailed ? (
                  <>
                    <img
                      src="/src/assets/images/hero_jobshield_workspace_1797085235962.jpg"
                      alt="Cybersecurity analyst inspecting suspicious recruitment messages at a dual-monitor workstation"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover lg:h-full"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B14]/80 via-[#070B14]/15 to-transparent"
                    />
                  </>
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-[#0D1424] to-[#13203B] p-8 text-center">
                    <ShieldCheck className="h-12 w-12 text-blue-400" aria-hidden="true" />
                    <p className="mt-4 font-display text-lg font-medium text-slate-200">
                      JobShield AI Threat Analysis Workspace
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Mechanism Strip */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-slate-800/90 rounded-xl border border-slate-800/90 bg-[#0D1424] sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            {MECHANISM_ITEMS.map((item) => (
              <div key={item.index} className="p-5 sm:p-6">
                <p className="font-mono text-xs font-medium text-blue-400 tabular-nums">
                  {item.index}
                </p>
                <h2 className="mt-2 font-display text-base font-semibold text-slate-100">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b border-slate-800/80 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-400">Workflow</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl text-balance">
              How JobShield AI evaluates suspicious outreach
            </h2>
            <p className="mt-3 text-base text-slate-400">
              Three focused steps turn ambiguous recruiter messages into documented risk intelligence.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-6"
              >
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  {item.step}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capabilities — Asymmetric Bento */}
      <section className="border-b border-slate-800/80 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-400">Detection Capabilities</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl text-balance">
                Built to catch modern hiring scams without false alarms
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              <span>Open Analytics Dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-7 lg:col-span-2">
              <SearchCheck className="h-6 w-6 text-blue-400" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold text-slate-100">
                Contextual Pattern Reasoning
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Legitimate companies offer remote flexibility and competitive compensation too. Rather than penalizing remote keywords alone, the analyzer cross-checks interview rigor, payment requests, email domain integrity, and pressure tactics before scoring risk.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-7">
              <Lock className="h-6 w-6 text-blue-400" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold text-slate-100">
                Honest Uncertainty Limits
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Every report states clearly what text analysis cannot prove—never claiming a recruiter or company is verified without independent corroboration.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-7">
              <FileText className="h-6 w-6 text-blue-400" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold text-slate-100">
                Downloadable PDF Reports
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Export any scan to a structured PDF threat brief or copy formatted findings to share with career advisors, classmates, or fraud teams.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-7 lg:col-span-2">
              <ShieldCheck className="h-6 w-6 text-blue-400" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold text-slate-100">
                SQLite Scan History &amp; Risk Filtering
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Every scan persists locally in SQLite so you can track high-risk alerts, filter past messages by Low, Medium, or High Risk, reopen complete explanations, and remove records anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Safety Awareness */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 rounded-xl border border-slate-800/90 bg-[#0D1424] p-6 sm:p-10 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full overflow-hidden rounded-lg border border-slate-800 bg-[#070B14]">
                {!safetyImgFailed ? (
                  <img
                    src="/src/assets/images/safety_verification_desk_1797085235035.jpg"
                    alt="Job applicant reviewing an employment offer letter carefully on a desk beside a laptop"
                    referrerPolicy="no-referrer"
                    onError={() => setSafetyImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[220px] items-center justify-center p-6 text-center">
                    <ShieldCheck className="h-10 w-10 text-blue-400" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-medium text-blue-400">Candidate Safety Awareness</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl text-balance">
                Know the warning signs before sharing personal documents
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Recruitment scams cost job seekers millions each year through fake onboarding deposits, check-cashing fraud, and identity theft. Use our interactive safety playbook alongside automated message scanning to verify every employer independently.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 text-sm text-slate-300 sm:grid-cols-2">
                <div className="border-t border-slate-800 pt-3">
                  Never pay upfront registration or laptop shipping fees.
                </div>
                <div className="border-t border-slate-800 pt-3">
                  Confirm recruiter email domains match the official website.
                </div>
                <div className="border-t border-slate-800 pt-3">
                  Insist on live video interviews rather than text-only chat.
                </div>
                <div className="border-t border-slate-800 pt-3">
                  Hold government IDs and banking info until formal HR onboarding.
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('safety')}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-white whitespace-nowrap shrink-0"
                >
                  <span>Read Full Safety Guide</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('scanner')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-transparent px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
                >
                  Launch Job Scanner
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
