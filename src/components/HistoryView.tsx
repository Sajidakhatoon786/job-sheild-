import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  Search,
  Trash2,
} from 'lucide-react';
import type { RiskCategory, ScanRecord } from '../types.ts';
import { downloadScanPdf, formatScanDate } from '../utils/reportExport.ts';
import type { AppView } from './Navbar.tsx';
import { RiskIndicator } from './RiskBadge.tsx';

interface HistoryViewProps {
  scans: ScanRecord[];
  isLoading: boolean;
  loadError: string | null;
  onRetry: () => void;
  onNavigate: (view: AppView) => void;
  onSelectScan: (scan: ScanRecord) => void;
  onDeleteScan: (id: string) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

type CategoryFilter = 'All' | RiskCategory;

const FILTER_OPTIONS: CategoryFilter[] = [
  'All',
  'High Risk',
  'Medium Risk',
  'Low Risk',
];

export function HistoryView({
  scans,
  isLoading,
  loadError,
  onRetry,
  onNavigate,
  onSelectScan,
  onDeleteScan,
  onNotify,
}: HistoryViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredScans = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return scans.filter((scan) => {
      if (categoryFilter !== 'All' && scan.riskCategory !== categoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        scan.messageText.toLowerCase().includes(query) ||
        scan.explanation.toLowerCase().includes(query) ||
        scan.sourceType.toLowerCase().includes(query) ||
        scan.suspiciousKeywords.some((kw) => kw.toLowerCase().includes(query))
      );
    });
  }, [scans, categoryFilter, searchQuery]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteScan(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col gap-4 border-b border-slate-800/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-400">SQLite Archive</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-slate-50">
            Scan History
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Inspect previous threat reports, filter by risk category, export PDFs, or remove entries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center justify-center self-start rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0 sm:self-auto"
        >
          New Job Scan
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter by risk category"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0D1424] p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = categoryFilter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setCategoryFilter(option)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages, keywords, or notes..."
            aria-label="Search scan history"
            className="w-full rounded-lg border border-slate-800 bg-[#0D1424] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
      </div>

      {/* Content Area */}
      <div className="mt-6 rounded-xl border border-slate-800/90 bg-[#0D1424]">
        {loadError && (
          <div className="p-6 text-sm text-red-300">
            <p>{loadError}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Retry
            </button>
          </div>
        )}

        {isLoading && !loadError && (
          <div className="divide-y divide-slate-800/70">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="flex items-center justify-between px-6 py-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-800" />
                <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && !loadError && filteredScans.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-200">
              {scans.length === 0
                ? 'No scan history recorded yet'
                : 'No scans match your active filter'}
            </p>
            <p className="mt-1.5 text-sm text-slate-400">
              {scans.length === 0
                ? 'Analyze a job offer or recruitment message in the Scanner to save your first report.'
                : 'Try clearing the search box or switching to the All filter.'}
            </p>
            {scans.length === 0 ? (
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
              >
                Open Scanner
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  setSearchQuery('');
                }}
                className="mt-5 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {!isLoading && !loadError && filteredScans.length > 0 && (
          <div className="divide-y divide-slate-800/80">
            {filteredScans.map((scan) => (
              <div
                key={scan.id}
                className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-slate-800/30 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <RiskIndicator category={scan.riskCategory} score={scan.riskScore} />
                    <span className="text-xs text-slate-400">{scan.sourceType}</span>
                    <span aria-hidden="true" className="text-xs text-slate-600">
                      ·
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {formatScanDate(scan.createdAt)}
                    </span>
                    <span aria-hidden="true" className="text-xs text-slate-600">
                      ·
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {scan.redFlags.length} red flag{scan.redFlags.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm font-medium text-slate-100 line-clamp-1">
                    {scan.messagePreview}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400 line-clamp-2">
                    {scan.explanation}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectScan(scan)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View Report</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      downloadScanPdf(scan);
                      onNotify('PDF report downloaded.', 'success');
                    }}
                    title="Download PDF report"
                    aria-label="Download PDF report"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PDF</span>
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === scan.id}
                    onClick={() => handleDelete(scan.id)}
                    title="Delete scan"
                    aria-label="Delete scan"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 text-slate-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
