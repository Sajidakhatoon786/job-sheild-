import { useState } from 'react';
import {
  AlertTriangle,
  Eraser,
  Loader2,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import { EXAMPLE_PROMPTS } from '../data/samples.ts';
import type { AnalyzeResponse, ApiErrorPayload, ScanRecord, SourceType } from '../types.ts';
import { AnalysisResultCard } from './AnalysisResultCard.tsx';

interface JobScannerProps {
  onScanCompleted: (scan: ScanRecord) => void;
  onNotify: (message: string, type?: 'success' | 'error') => void;
  initialScan?: ScanRecord | null;
}

const SOURCE_TYPES: SourceType[] = [
  'Job Offer',
  'Email',
  'WhatsApp / Chat',
  'Recruiter Message',
];

const MIN_CHARS = 20;
const MAX_CHARS = 12000;

export function JobScanner({
  onScanCompleted,
  onNotify,
  initialScan = null,
}: JobScannerProps) {
  const [messageText, setMessageText] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('Job Offer');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ApiErrorPayload | null>(null);
  const [currentResult, setCurrentResult] = useState<ScanRecord | null>(initialScan);

  const trimmedLength = messageText.trim().length;

  const handleLoadExample = (exampleId: string) => {
    const sample = EXAMPLE_PROMPTS.find((item) => item.id === exampleId);
    if (!sample) return;
    setMessageText(sample.text);
    setSourceType(sample.sourceType);
    setValidationError(null);
    setApiError(null);
  };

  const handleClear = () => {
    setMessageText('');
    setValidationError(null);
    setApiError(null);
    setCurrentResult(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setApiError(null);

    const trimmed = messageText.trim();
    if (trimmed.length < MIN_CHARS) {
      setValidationError(
        `Please enter at least ${MIN_CHARS} characters so JobShield AI has enough context to analyze.`
      );
      return;
    }

    if (trimmed.length > MAX_CHARS) {
      setValidationError(
        `Message exceeds the ${MAX_CHARS.toLocaleString()} character limit.`
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          sourceType,
        }),
      });

      const payload = (await response.json()) as AnalyzeResponse & ApiErrorPayload;

      if (!response.ok) {
        setApiError({
          error: payload.error || 'Analysis request failed.',
          errorCode: payload.errorCode,
          help: payload.help,
        });
        onNotify(payload.error || 'Analysis failed.', 'error');
        return;
      }

      setCurrentResult(payload.scan);
      onScanCompleted(payload.scan);
      onNotify(
        `Scan complete: ${payload.scan.riskCategory} (${payload.scan.riskScore}/100).`,
        'success'
      );
    } catch {
      setApiError({
        error: 'Unable to reach the JobShield AI backend service.',
        help: 'Confirm the backend server is running on port 3000 and try again.',
      });
      onNotify('Network error communicating with backend.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-blue-400">AI Threat Scanner</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-50 sm:text-4xl text-balance">
          Analyze a Job Offer or Recruiter Message
        </h1>
        <p className="mt-3 text-base text-slate-300">
          Paste any suspicious job description, email, or chat message below. Our Gemini-powered analyzer evaluates full context, scores risk from 0 to 100, and explains every indicator.
        </p>
      </div>

      {/* Clearly labeled Example Prompts for Testing */}
      <div className="mt-8 rounded-xl border border-slate-800/90 bg-[#0D1424] p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-semibold tracking-wide text-slate-300">
            Example Prompts (For Testing &amp; Demonstration)
          </p>
          <span className="text-xs text-slate-400">
            Loads sample text into the scanner for live AI analysis
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {EXAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadExample(sample.id)}
              disabled={isAnalyzing}
              className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 text-left transition-colors hover:border-blue-500/50 hover:bg-slate-900/80 disabled:opacity-50"
            >
              <p className="text-sm font-medium text-slate-100">{sample.label}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {sample.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Scanner Input Form */}
      <form
        onSubmit={handleAnalyze}
        className="mt-6 rounded-xl border border-slate-800/90 bg-[#0D1424] p-6 sm:p-7"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <label
              htmlFor="job-message-input"
              className="block text-sm font-semibold text-slate-100"
            >
              Message Channel &amp; Content
            </label>
            <p className="mt-0.5 text-xs text-slate-400">
              Select where you received the outreach for tailored context analysis.
            </p>
          </div>

          <div
            role="group"
            aria-label="Message channel"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#070B14] p-1 border border-slate-800"
          >
            {SOURCE_TYPES.map((type) => {
              const active = sourceType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSourceType(type)}
                  disabled={isAnalyzing}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          id="job-message-input"
          value={messageText}
          onChange={(e) => {
            setMessageText(e.target.value);
            if (validationError) setValidationError(null);
          }}
          placeholder="Paste your job offer, recruitment message or email here..."
          rows={8}
          disabled={isAnalyzing}
          className="mt-4 w-full rounded-lg border border-slate-700/90 bg-[#070B14] p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:opacity-60"
        />

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="font-mono tabular-nums">
              {trimmedLength.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
            </span>
            <span aria-hidden="true">·</span>
            <span>Minimum {MIN_CHARS} characters</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleClear}
              disabled={isAnalyzing || (!messageText && !currentResult)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 active:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Message...</span>
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                  <span>Scan Job Offer</span>
                </>
              )}
            </button>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5 text-sm text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {apiError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-red-100">{apiError.error}</p>
                {apiError.help && (
                  <p className="mt-1 text-xs leading-relaxed text-red-200/90">
                    {apiError.help}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Loading State Indicator */}
      {isAnalyzing && (
        <div
          aria-live="polite"
          className="mt-8 rounded-xl border border-blue-500/30 bg-[#0D1424] p-8 text-center"
        >
          <Loader2
            className="mx-auto h-8 w-8 animate-spin text-blue-400"
            aria-hidden="true"
          />
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-100">
            Running Gemini Fraud Pattern Analysis
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Evaluating compensation realism, payment triggers, communication channels, and domain signals...
          </p>
        </div>
      )}

      {/* Results View */}
      {!isAnalyzing && currentResult && (
        <div className="mt-8">
          <AnalysisResultCard scan={currentResult} onNotify={onNotify} />
        </div>
      )}

      {/* Initial Empty Guidance */}
      {!isAnalyzing && !currentResult && !apiError && (
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-slate-800/80 bg-[#0D1424]/60 p-5 text-sm text-slate-400">
          <Sparkles className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            Every completed scan is saved automatically to your SQLite scan history so you can review past findings, filter by risk category, or export PDF reports anytime.
          </p>
        </div>
      )}
    </div>
  );
}
