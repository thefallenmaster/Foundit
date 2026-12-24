import React from 'react';
import { MapPin } from 'lucide-react';
import { formatRelativeTime } from '../lib/format';
import type { LostFoundItem } from '../types';
import { ItemMedia } from './CategoryMedia';
import { StatusBadge } from './StatusBadge';

interface ItemCardProps {
  item: LostFoundItem;
  pendingClaimsCount?: number;
  onSelect: (item: LostFoundItem) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  pendingClaimsCount = 0,
  onSelect,
}) => {
  const isReturned = item.status === 'returned';

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`group text-left w-full flex flex-col gap-3 p-3.5 rounded-xl bg-white dark:bg-zinc-900/60 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 cursor-pointer ${
        isReturned ? 'opacity-75 hover:opacity-100' : ''
      }`}
    >
      <ItemMedia
        src={item.photoDataUrl}
        alt={item.title}
        category={item.category}
        isReturned={isReturned}
      />

      <div className="flex flex-col gap-1.5 min-w-0 px-0.5 pb-0.5">
        <div className="flex items-center justify-between gap-2">
          <StatusBadge type={item.type} status={item.status} />
          <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums whitespace-nowrap shrink-0">
            {formatRelativeTime(item.createdAt)}
          </span>
        </div>

        <h3 className="text-[15px] font-semibold leading-snug text-neutral-900 dark:text-neutral-100 truncate">
          {item.title}
        </h3>

        <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1 min-w-0 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
            <span className="truncate">{item.location}</span>
          </span>

          {item.isOwnPost && (
            <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-300 whitespace-nowrap shrink-0">
              {pendingClaimsCount > 0
                ? `Your post · ${pendingClaimsCount} new`
                : 'Your post'}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};
