import React from 'react';
import { Check, Search, Sparkles } from 'lucide-react';
import type { ItemStatus, ItemType } from '../types';

interface StatusBadgeProps {
  type: ItemType;
  status: ItemStatus;
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  type,
  status,
  showIcon = false,
}) => {
  if (status === 'returned') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border whitespace-nowrap shrink-0 bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60">
        {showIcon && <Check className="w-3 h-3" strokeWidth={2} />}
        Returned
      </span>
    );
  }

  if (type === 'lost') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border whitespace-nowrap shrink-0 bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/45 dark:text-rose-300 dark:border-rose-900/65">
        {showIcon && <Search className="w-3 h-3" strokeWidth={2} />}
        Lost
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border whitespace-nowrap shrink-0 bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/45 dark:text-emerald-300 dark:border-emerald-900/65">
      {showIcon && <Sparkles className="w-3 h-3" strokeWidth={2} />}
      Found
    </span>
  );
};
