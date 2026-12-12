import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { RiskCategory } from '../types.ts';

interface RiskBadgeProps {
  category: RiskCategory;
  score?: number;
}

export function RiskIndicator({ category, score }: RiskBadgeProps) {
  if (category === 'High Risk') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 whitespace-nowrap shrink-0">
        <ShieldAlert className="h-3.5 w-3.5 text-red-400 shrink-0" aria-hidden="true" />
        <span>High Risk</span>
        {typeof score === 'number' && (
          <span className="font-mono tabular-nums text-red-200">· {score}</span>
        )}
      </span>
    );
  }

  if (category === 'Medium Risk') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 whitespace-nowrap shrink-0">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
        <span>Medium Risk</span>
        {typeof score === 'number' && (
          <span className="font-mono tabular-nums text-amber-200">· {score}</span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 whitespace-nowrap shrink-0">
      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
      <span>Low Risk</span>
      {typeof score === 'number' && (
        <span className="font-mono tabular-nums text-emerald-200">· {score}</span>
      )}
    </span>
  );
}
