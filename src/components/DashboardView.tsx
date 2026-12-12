import {
  ArrowRight,
  Eye,
  ScanSearch,
  Trash2,
} from 'lucide-react';
import type { DashboardStats, ScanRecord } from '../types.ts';
import { formatScanDate } from '../utils/reportExport.ts';
import type { AppView } from './Navbar.tsx';
import { RiskIndicator } from './RiskBadge.tsx';

interface DashboardViewProps {
  stats: DashboardStats;
  scans: ScanRecord[];
  isLoading: boolean;
  loadError: string | null;
  onRetry: () => void;
  onNavigate: (view: AppView) => void;
  onSelectScan: (scan: ScanRecord) => void;
  onDeleteScan: (id: string) => Promise<void>;
}

export function DashboardView({
  stats,
  scans,
  isLoading,
  loadError,
  onRetry,
  onNavigate,
  onSelectScan,
  onDeleteScan,
}: DashboardViewProps) {
  const recentScans = scans.slice(0, 6);
  const total = stats.totalScans;
  const highPct = total > 0 ? Math.round((stats.highRiskCount / total) * 100) : 0;
  const medPct = total > 0 ? Math.round((stats.mediumRiskCount / total) * 100) : 0;
  const lowPct = total > 0 ? Math.max(0, 100 - highPct - medPct) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-800/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-400">Overview Telemetry</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-slate-50">
            Security Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Summary of all job offers and recruitment messages stored in SQLite.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0 sm:self-auto"
        >
          <ScanSearch className="h-4 w-4" aria-hidden="true" />
          <span>Quick Scan</span>
        </button>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-5">
          <p className="text-xs font-medium text-slate-400">Total Messages Scanned</p>
          <p className="mt-3 font-mono text-3xl font-semibold text-slate-50 tabular-nums">
            {isLoading ? '—' : stats.totalScans}
          </p>
          <p className="mt-2 text-xs text-slate-500">Persisted in local SQLite</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-5">
          <p className="text-xs font-medium text-slate-400">High-Risk Detected</p>
          <p className="mt-3 font-mono text-3xl font-semibold text-red-400 tabular-nums">
            {isLoading ? '—' : stats.highRiskCount}
          </p>
          <p className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
            {highPct}% of total scans
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-5">
          <p className="text-xs font-medium text-slate-400">Low-Risk Messages</p>
          <p className="mt-3 font-mono text-3xl font-semibold text-emerald-400 tabular-nums">
            {isLoading ? '—' : stats.lowRiskCount}
          </p>
          <p className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
            {lowPct}% of total scans
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-5">
          <p className="text-xs font-medium text-slate-400">Average Risk Score</p>
          <p className="mt-3 font-mono text-3xl font-semibold text-blue-400 tabular-nums">
            {isLoading ? '—' : `${stats.averageRiskScore}`}
            <span className="text-base font-normal text-slate-500"> / 100</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
            {stats.mediumRiskCount} medium-risk alerts
          </p>
        </div>
      </div>

      {/* Risk Distribution Overview */}
      <section className="mt-6 rounded-xl border border-slate-800/90 bg-[#0D1424] p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Risk Category Breakdown
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-mono tabular-nums">
            <span className="text-red-300">High: {stats.highRiskCount} ({highPct}%)</span>
            <span className="text-amber-300">Medium: {stats.mediumRiskCount} ({medPct}%)</span>
            <span className="text-emerald-300">Low: {stats.lowRiskCount} ({lowPct}%)</span>
          </div>
        </div>

        <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
          {total > 0 ? (
            <>
              {highPct > 0 && (
                <div
                  className="bg-red-500 transition-all duration-300"
                  style={{ width: `${highPct}%` }}
                  title={`High Risk: ${highPct}%`}
                />
              )}
              {medPct > 0 && (
                <div
                  className="bg-amber-500 transition-all duration-300"
                  style={{ width: `${medPct}%` }}
                  title={`Medium Risk: ${medPct}%`}
                />
              )}
              {lowPct > 0 && (
                <div
                  className="bg-emerald-500 transition-all duration-300"
                  style={{ width: `${lowPct}%` }}
                  title={`Low Risk: ${lowPct}%`}
                />
              )}
            </>
          ) : (
            <div className="w-full bg-slate-800" />
          )}
        </div>
      </section>

      {/* Recent Scan Activity */}
      <section className="mt-6 rounded-xl border border-slate-800/90 bg-[#0D1424]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800/90 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Recent Scan Activity
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            <span>View All History</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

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
            {[1, 2, 3].map((row) => (
              <div key={row} className="flex items-center justify-between px-6 py-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-800" />
                <div className="h-4 w-20 animate-pulse rounded bg-slate-800" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && !loadError && recentScans.length === 0 && (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-200">
              No job offers scanned yet
            </p>
            <p className="mt-1.5 text-sm text-slate-400">
              Run your first scan to populate dashboard statistics and recent activity.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Scan Your First Job Offer
            </button>
          </div>
        )}

        {!isLoading && !loadError && recentScans.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs font-medium text-slate-400">
                  <th className="px-6 py-3">Message Preview</th>
                  <th className="px-4 py-3 whitespace-nowrap">Channel</th>
                  <th className="px-4 py-3 whitespace-nowrap">Category</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Score</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Analyzed</th>
                  <th className="px-6 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {recentScans.map((scan) => (
                  <tr
                    key={scan.id}
                    className="transition-colors hover:bg-slate-800/35"
                  >
                    <td className="max-w-xs px-6 py-3.5 text-slate-200">
                      <p className="truncate">{scan.messagePreview}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                      {scan.sourceType}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <RiskIndicator category={scan.riskCategory} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-sm font-semibold text-slate-100 tabular-nums whitespace-nowrap">
                      {scan.riskScore}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {formatScanDate(scan.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectScan(scan)}
                          title="View full analysis"
                          aria-label="View full analysis"
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-700/80 px-2.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScan(scan.id)}
                          title="Delete scan"
                          aria-label="Delete scan"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 text-slate-400 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
