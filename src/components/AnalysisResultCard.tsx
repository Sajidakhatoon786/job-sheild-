import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Info,
  ShieldCheck,
} from 'lucide-react';
import type { ScanRecord } from '../types.ts';
import {
  buildPlainTextReport,
  downloadScanPdf,
  formatScanDate,
} from '../utils/reportExport.ts';
import { RiskIndicator } from './RiskBadge.tsx';

interface AnalysisResultCardProps {
  scan: ScanRecord;
  onNotify?: (message: string, type?: 'success' | 'error') => void;
}

export function AnalysisResultCard({ scan, onNotify }: AnalysisResultCardProps) {
  const [copied, setCopied] = useState(false);

  const scoreBarColor =
    scan.riskCategory === 'High Risk'
      ? 'bg-red-500'
      : scan.riskCategory === 'Medium Risk'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  const scoreTextColor =
    scan.riskCategory === 'High Risk'
      ? 'text-red-400'
      : scan.riskCategory === 'Medium Risk'
        ? 'text-amber-400'
        : 'text-emerald-400';

  const handleCopy = async () => {
    try {
      const reportText = buildPlainTextReport(scan);
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      onNotify?.('Analysis report copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Unable to access clipboard in this browser.', 'error');
    }
  };

  const handleDownloadPdf = () => {
    try {
      downloadScanPdf(scan);
      onNotify?.('PDF report downloaded.', 'success');
    } catch {
      onNotify?.('Failed to generate PDF report.', 'error');
    }
  };

  return (
    <section
      aria-label="AI Analysis Results"
      className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-6 sm:p-8"
    >
      {/* Top Header Row */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-xl font-semibold text-slate-50 sm:text-2xl">
              Threat Assessment Report
            </h2>
            <RiskIndicator category={scan.riskCategory} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{scan.sourceType}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatScanDate(scan.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">ID {scan.id.slice(0, 8)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#070B14] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy Report'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Risk Score Meter */}
      <div className="mt-6 border-b border-slate-800/80 pb-6">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm font-medium text-slate-300">
            Estimated Fraud Risk Score
          </span>
          <div className="flex items-baseline gap-1 font-mono tabular-nums">
            <span className={`text-3xl font-semibold ${scoreTextColor}`}>
              {scan.riskScore}
            </span>
            <span className="text-sm text-slate-500">/ 100</span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={scan.riskScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Fraud risk score ${scan.riskScore} out of 100`}
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${scoreBarColor}`}
            style={{ width: `${scan.riskScore}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
          <span>0 · Low Risk</span>
          <span>35 · Medium Risk</span>
          <span>70 · High Risk</span>
          <span>100</span>
        </div>
      </div>

      {/* AI Explanation */}
      <div className="mt-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            AI Contextual Explanation
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
            {scan.explanation}
          </p>
        </div>

        {/* Verification & Uncertainty Notice */}
        <div className="flex items-start gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-4">
          <Info className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
          <div className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            <span className="font-medium text-slate-100">Verification Scope: </span>
            {scan.uncertaintyNote ||
              'Text analysis alone cannot independently verify a recruiter or employer without checking official corporate domains and live interview channels.'}
          </div>
        </div>

        {/* Red Flags & Suspicious Keywords */}
        <div className="grid grid-cols-1 gap-8 border-t border-slate-800/80 pt-6 lg:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>Detected Red Flags ({scan.redFlags.length})</span>
            </h3>
            {scan.redFlags.length > 0 ? (
              <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                {scan.redFlags.map((flag) => (
                  <li
                    key={flag}
                    className="rounded-lg border border-slate-800/80 bg-[#070B14] px-3.5 py-2.5 leading-relaxed"
                  >
                    {flag}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                No common recruitment scam red flags were detected in the submitted text.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Suspicious Keywords &amp; Phrases ({scan.suspiciousKeywords.length})
            </h3>
            {scan.suspiciousKeywords.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {scan.suspiciousKeywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-md border border-slate-700/80 bg-[#070B14] px-2.5 py-1 font-mono text-xs text-slate-200"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                No high-risk keywords or manipulative urgency phrases were extracted.
              </p>
            )}

            {/* Safety Recommendations */}
            <h3 className="mt-7 flex items-center gap-2 text-sm font-semibold text-slate-100">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Safety Recommendations</span>
            </h3>
            <ol className="mt-3 space-y-2 text-sm text-slate-300">
              {scan.recommendations.map((rec, idx) => (
                <li key={rec} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="font-mono text-xs text-blue-400 tabular-nums mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{rec}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
