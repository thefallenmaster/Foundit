import React, { useMemo } from 'react';
import {
  ArrowUpDown,
  Eye,
  EyeOff,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  type ClaimRecord,
  type ItemCategory,
  type ItemType,
  type LostFoundItem,
  type SortOrder,
} from '../types';
import { ItemCard } from './ItemCard';

interface FeedViewProps {
  items: LostFoundItem[];
  claims: ClaimRecord[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  typeFilter: 'all' | ItemType;
  onTypeFilterChange: (f: 'all' | ItemType) => void;
  categoryFilter: 'all' | ItemCategory;
  onCategoryFilterChange: (c: 'all' | ItemCategory) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (s: SortOrder) => void;
  hideReturned: boolean;
  onToggleHideReturned: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSelectItem: (item: LostFoundItem) => void;
  onClearFilters: () => void;
}

export const FeedView: React.FC<FeedViewProps> = ({
  items,
  claims,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortOrder,
  onSortOrderChange,
  hideReturned,
  onToggleHideReturned,
  searchInputRef,
  onSelectItem,
  onClearFilters,
}) => {
  const counts = useMemo(() => {
    const active = hideReturned ? items.filter((i) => i.status !== 'returned') : items;
    return {
      all: active.length,
      lost: active.filter((i) => i.type === 'lost').length,
      found: active.filter((i) => i.type === 'found').length,
      returnedTotal: items.filter((i) => i.status === 'returned').length,
    };
  }, [items, hideReturned]);

  const pendingCountsByItem = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of claims) {
      if (!c.isOwnSubmission && c.status === 'pending') {
        map[c.itemId] = (map[c.itemId] ?? 0) + 1;
      }
    }
    return map;
  }, [claims]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = items.filter((item) => {
      if (hideReturned && item.status === 'returned') return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (query) {
        const haystack = `${item.title} ${item.description} ${item.location} ${
          item.spotDetail ?? ''
        } ${item.category}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    // Returned items always sink below open items
    return [...list].sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === 'returned' ? 1 : -1;
      }
      return sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt;
    });
  }, [items, hideReturned, typeFilter, categoryFilter, searchQuery, sortOrder]);

  const hasActiveFilter =
    searchQuery.trim() !== '' || typeFilter !== 'all' || categoryFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Compact editorial intro + instant search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-[28px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight">
            Campus feed
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Browse lost and found reports across campus. Tap any item to verify or respond.
          </p>
        </div>

        {/* Real-time Search */}
        <div className="relative w-full md:w-80 lg:w-96 shrink-0">
          <Search
            className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.8}
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && searchQuery) {
                e.stopPropagation();
                onSearchChange('');
              }
            }}
            placeholder="Search items, locations, details..."
            aria-label="Search lost and found items"
            className="w-full h-11 pl-10 pr-10 text-sm rounded-xl bg-white dark:bg-zinc-900/70 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 transition-colors [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden md:inline-flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[11px] font-mono text-neutral-400 dark:text-neutral-500 border border-neutral-200 dark:border-neutral-800 rounded pointer-events-none">
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Controls toolbar */}
      <div className="space-y-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Segmented All / Lost / Found */}
          <div
            role="tablist"
            aria-label="Filter by report type"
            className="inline-flex items-center p-1 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200/70 dark:border-neutral-800/80"
          >
            {(
              [
                { id: 'all', label: 'All', count: counts.all },
                { id: 'lost', label: 'Lost', count: counts.lost },
                { id: 'found', label: 'Found', count: counts.found },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onTypeFilterChange(tab.id)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                    active
                      ? 'bg-white dark:bg-zinc-800 text-neutral-900 dark:text-neutral-100 border border-neutral-200/80 dark:border-neutral-700'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 border border-transparent'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`ml-1.5 tabular-nums ${
                      active
                        ? 'text-neutral-500 dark:text-neutral-400'
                        : 'text-neutral-400 dark:text-neutral-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sort & Returned toggle */}
          <div className="flex items-center gap-2">
            {counts.returnedTotal > 0 && (
              <button
                type="button"
                onClick={onToggleHideReturned}
                aria-pressed={hideReturned}
                className={`min-h-[44px] md:min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                  hideReturned
                    ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-neutral-100 dark:text-neutral-950 dark:border-neutral-100'
                    : 'bg-white dark:bg-zinc-900/60 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                {hideReturned ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                <span>{hideReturned ? 'Returned hidden' : 'Hide returned'}</span>
              </button>
            )}

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400 absolute left-3 pointer-events-none" />
              <select
                value={sortOrder}
                onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}
                aria-label="Sort items"
                className="min-h-[44px] md:min-h-[38px] pl-8 pr-7 text-xs font-medium rounded-lg bg-white dark:bg-zinc-900/60 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 cursor-pointer appearance-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Horizontal-scroll category strip */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5"
          aria-label="Filter by category"
        >
          {(['all', ...CATEGORIES] as const).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryFilterChange(cat)}
                className={`min-h-[40px] md:min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                  active
                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
                    : 'bg-transparent text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-zinc-900 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results grid or empty state */}
      {filteredItems.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center px-4 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white/50 dark:bg-zinc-900/20">
          <div className="w-11 h-11 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-400 mb-3">
            <SearchX className="w-5 h-5" strokeWidth={1.6} />
          </div>
          <h2 className="text-base font-medium text-neutral-900 dark:text-neutral-100">
            No matching items
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm">
            {items.length === 0
              ? 'No items have been posted yet. Be the first to report a lost or found item on campus.'
              : 'Try a different search keyword, category, or show returned items.'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-4 min-h-[44px] px-4 rounded-lg border border-neutral-200 dark:border-neutral-800 text-sm font-medium text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              pendingClaimsCount={pendingCountsByItem[item.id] ?? 0}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};
