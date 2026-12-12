import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import type { ScanRecord } from '../types.ts';
import { AnalysisResultCard } from './AnalysisResultCard.tsx';

interface ScanDetailModalProps {
  scan: ScanRecord | null;
  onClose: () => void;
  onDelete: (id: string) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export function ScanDetailModal({
  scan,
  onClose,
  onDelete,
  onNotify,
}: ScanDetailModalProps) {
  useEffect(() => {
    if (!scan) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [scan, onClose]);

  if (!scan) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Scan Details"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 sm:p-6 lg:p-10"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-xl border border-slate-800 bg-[#070B14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <p className="text-sm font-medium text-slate-300">
            Saved Scan Record ·{' '}
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {scan.id.slice(0, 8)}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await onDelete(scan.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete Record</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close scan details"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <AnalysisResultCard scan={scan} onNotify={onNotify} />

          <div className="rounded-xl border border-slate-800/90 bg-[#0D1424] p-5">
            <h3 className="text-sm font-semibold text-slate-100">
              Original Submitted Message
            </h3>
            <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-300">
              {scan.messageText}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
