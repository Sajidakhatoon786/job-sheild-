import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { DashboardView } from './components/DashboardView.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { JobScanner } from './components/JobScanner.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { type AppView, Navbar } from './components/Navbar.tsx';
import { SafetyGuide } from './components/SafetyGuide.tsx';
import { ScanDetailModal } from './components/ScanDetailModal.tsx';
import type { DashboardStats, HistoryResponse, ScanRecord } from './types.ts';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error';
}

const EMPTY_STATS: DashboardStats = {
  totalScans: 0,
  highRiskCount: 0,
  mediumRiskCount: 0,
  lowRiskCount: 0,
  averageRiskScore: 0,
};

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      const id = Date.now();
      setToast({ id, message, type });
      setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3600);
    },
    []
  );

  const loadHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    setHistoryError(null);
    try {
      const response = await fetch('/api/history');
      if (!response.ok) {
        throw new Error('Failed to load scan history.');
      }
      const data = (await response.json()) as HistoryResponse;
      setScans(data.scans);
      setStats(data.stats);
    } catch {
      setHistoryError('Could not load saved scan history from the backend.');
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScanCompleted = (newScan: ScanRecord) => {
    setScans((prev) => [newScan, ...prev]);
    void loadHistory();
  };

  const handleDeleteScan = async (id: string) => {
    try {
      const response = await fetch(`/api/history/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        notify('Failed to delete scan record.', 'error');
        return;
      }
      setScans((prev) => prev.filter((item) => item.id !== id));
      notify('Scan removed from history.', 'success');
      void loadHistory();
    } catch {
      notify('Network error while deleting scan.', 'error');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#070B14] text-slate-100">
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'overview' && <LandingPage onNavigate={handleNavigate} />}

        {activeView === 'scanner' && (
          <JobScanner
            onScanCompleted={handleScanCompleted}
            onNotify={notify}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            stats={stats}
            scans={scans}
            isLoading={isLoadingHistory}
            loadError={historyError}
            onRetry={loadHistory}
            onNavigate={handleNavigate}
            onSelectScan={setSelectedScan}
            onDeleteScan={handleDeleteScan}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            scans={scans}
            isLoading={isLoadingHistory}
            loadError={historyError}
            onRetry={loadHistory}
            onNavigate={handleNavigate}
            onSelectScan={setSelectedScan}
            onDeleteScan={handleDeleteScan}
            onNotify={notify}
          />
        )}

        {activeView === 'safety' && <SafetyGuide onNavigate={handleNavigate} />}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#070B14]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="font-display text-sm font-semibold text-slate-200">
              JobShield AI
            </p>
            <p className="mt-1 text-xs text-slate-400">
              AI risk assessments analyze message patterns only and do not independently verify employers. Always confirm official corporate domains before sharing personal data.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="hover:text-slate-100 whitespace-nowrap"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('scanner')}
              className="hover:text-slate-100 whitespace-nowrap"
            >
              Scanner
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="hover:text-slate-100 whitespace-nowrap"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('history')}
              className="hover:text-slate-100 whitespace-nowrap"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('safety')}
              className="hover:text-slate-100 whitespace-nowrap"
            >
              Safety Guide
            </button>
          </div>
        </div>
      </footer>

      <ScanDetailModal
        scan={selectedScan}
        onClose={() => setSelectedScan(null)}
        onDelete={handleDeleteScan}
        onNotify={notify}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-lg ${
            toast.type === 'error'
              ? 'border-red-500/40 bg-[#1A0D12] text-red-100'
              : 'border-emerald-500/40 bg-[#0B1C16] text-emerald-100'
          }`}
        >
          {toast.type === 'error' ? (
            <ShieldAlert className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          )}
          <span className="flex-1 text-xs font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
