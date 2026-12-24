import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Compass,
  Moon,
  PlusSquare,
  Search,
  Sun,
} from 'lucide-react';
import { ActivityView } from './components/ActivityView';
import { FeedView } from './components/FeedView';
import { ItemDetailModal } from './components/ItemDetailModal';
import { PostItemView } from './components/PostItemView';
import { Toast, type ToastMessage } from './components/Toast';
import {
  clearAllData,
  loadClaims,
  loadItems,
  loadPreferences,
  resetToSampleData,
  saveClaims,
  saveItems,
  savePreferences,
} from './lib/storage';
import type {
  AppTab,
  ClaimRecord,
  ItemCategory,
  ItemType,
  LostFoundItem,
  SortOrder,
  UserPreferences,
} from './types';

export default function App() {
  const [items, setItems] = useState<LostFoundItem[]>(() => loadItems());
  const [claims, setClaims] = useState<ClaimRecord[]>(() => loadClaims());
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());

  const [activeTab, setActiveTab] = useState<AppTab>('feed');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Feed filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ItemType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ItemCategory>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((text: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  // Sync theme class on <html> and persist preferences
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences(prefs);
  }, [prefs]);

  // Global "/" shortcut to focus search
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      setActiveTab('feed');
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const updatePrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = () => {
    updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' });
  };

  const handleSearchTrigger = () => {
    setActiveTab('feed');
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      searchInputRef.current?.focus();
    });
  };

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  const existingClaimForSelected = useMemo(() => {
    if (!selectedItemId) return undefined;
    return claims.find((c) => c.itemId === selectedItemId && c.isOwnSubmission);
  }, [claims, selectedItemId]);

  const incomingCountForSelected = useMemo(() => {
    if (!selectedItemId) return 0;
    return claims.filter(
      (c) => c.itemId === selectedItemId && !c.isOwnSubmission && c.status === 'pending'
    ).length;
  }, [claims, selectedItemId]);

  const totalPendingIncoming = useMemo(
    () => claims.filter((c) => !c.isOwnSubmission && c.status === 'pending').length,
    [claims]
  );

  const handleCreateItem = (newItem: LostFoundItem): { ok: boolean; error?: string } => {
    const nextItems = [newItem, ...items];
    const saved = saveItems(nextItems);
    if (!saved.ok) {
      return saved;
    }
    setItems(nextItems);
    setActiveTab('feed');
    setTypeFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      newItem.type === 'found' ? 'Found item published to feed' : 'Lost item published to feed'
    );
    return { ok: true };
  };

  const handleSubmitClaim = ({
    item,
    senderName,
    senderContact,
    messageOrAnswer,
  }: {
    item: LostFoundItem;
    senderName: string;
    senderContact: string;
    messageOrAnswer: string;
  }) => {
    const newClaim: ClaimRecord = {
      id: `claim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemId: item.id,
      itemTitle: item.title,
      itemType: item.type,
      kind: item.type === 'found' ? 'claim' : 'found-report',
      senderName,
      senderContact,
      messageOrAnswer,
      createdAt: Date.now(),
      status: 'pending',
      isOwnSubmission: true,
    };
    const nextClaims = [newClaim, ...claims];
    setClaims(nextClaims);
    saveClaims(nextClaims);
    showToast(
      item.type === 'found'
        ? 'Ownership claim submitted'
        : 'Found note sent to the owner'
    );
  };

  const handleMarkItemReturned = (itemId: string) => {
    const nextItems = items.map((item) =>
      item.id === itemId
        ? { ...item, status: 'returned' as const, returnedAt: Date.now() }
        : item
    );
    setItems(nextItems);
    saveItems(nextItems);
    showToast('Marked as returned');
  };

  const handleToggleItemReturned = (itemId: string) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    const nextStatus = target.status === 'returned' ? 'open' : 'returned';
    const nextItems = items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            status: nextStatus as 'open' | 'returned',
            returnedAt: nextStatus === 'returned' ? Date.now() : undefined,
          }
        : item
    );
    setItems(nextItems);
    saveItems(nextItems);
    showToast(nextStatus === 'returned' ? 'Marked as returned' : 'Post reopened');
  };

  const handleAcceptClaimAndReturn = (claimId: string, itemId: string) => {
    const nextClaims = claims.map((c) => {
      if (c.id === claimId) return { ...c, status: 'accepted' as const };
      if (c.itemId === itemId && !c.isOwnSubmission && c.status === 'pending') {
        return { ...c, status: 'dismissed' as const };
      }
      return c;
    });
    const nextItems = items.map((item) =>
      item.id === itemId
        ? { ...item, status: 'returned' as const, returnedAt: Date.now() }
        : item
    );
    setClaims(nextClaims);
    setItems(nextItems);
    saveClaims(nextClaims);
    saveItems(nextItems);
    showToast('Item marked as returned');
  };

  const handleDismissClaim = (claimId: string) => {
    const nextClaims = claims.map((c) =>
      c.id === claimId ? { ...c, status: 'dismissed' as const } : c
    );
    setClaims(nextClaims);
    saveClaims(nextClaims);
    showToast('Response dismissed');
  };

  const handleDeleteItem = (itemId: string) => {
    const nextItems = items.filter((i) => i.id !== itemId);
    const nextClaims = claims.filter((c) => c.itemId !== itemId);
    setItems(nextItems);
    setClaims(nextClaims);
    saveItems(nextItems);
    saveClaims(nextClaims);
    if (selectedItemId === itemId) setSelectedItemId(null);
    showToast('Post deleted');
  };

  const handleResetSampleData = () => {
    const sample = resetToSampleData();
    setItems(sample.items);
    setClaims(sample.claims);
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    showToast('Sample campus data restored');
  };

  const handleClearAllData = () => {
    clearAllData();
    setItems([]);
    setClaims([]);
    setSelectedItemId(null);
    showToast('All local data cleared');
  };

  const navItems: { id: AppTab; label: string; icon: typeof Compass; badge?: number }[] = [
    { id: 'feed', label: 'Feed', icon: Compass },
    { id: 'post', label: 'Post Item', icon: PlusSquare },
    {
      id: 'activity',
      label: 'My Activity',
      icon: Activity,
      badge: totalPendingIncoming > 0 ? totalPendingIncoming : undefined,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 dark:bg-zinc-950 dark:text-neutral-100 transition-colors duration-150">
      {/* Sticky Top Bar (56px height) */}
      <header className="sticky top-0 z-30 h-14 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('feed');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-[17px] font-bold tracking-tight text-neutral-900 dark:text-neutral-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 rounded-md px-1 -ml-1 min-h-[44px] flex items-center cursor-pointer"
          >
            FoundIt
          </button>

          {/* Desktop Center Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1"
          >
            {navItems.map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(nav.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative min-h-[40px] px-3.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                    active
                      ? 'text-neutral-900 dark:text-neutral-100 bg-neutral-100 dark:bg-zinc-900'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100/60 dark:hover:bg-zinc-900/60'
                  }`}
                >
                  {nav.label}
                  {nav.badge !== undefined && (
                    <span className="ml-1.5 text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                      ({nav.badge})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-0.5 shrink-0 -mr-2">
            <button
              type="button"
              onClick={handleSearchTrigger}
              aria-label="Search campus feed"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                prefs.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 cursor-pointer"
            >
              {prefs.theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" strokeWidth={1.8} />
              ) : (
                <Moon className="w-[18px] h-[18px]" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-14">
        {activeTab === 'feed' && (
          <FeedView
            items={items}
            claims={claims}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            hideReturned={prefs.hideReturned}
            onToggleHideReturned={() => updatePrefs({ hideReturned: !prefs.hideReturned })}
            searchInputRef={searchInputRef}
            onSelectItem={(item) => setSelectedItemId(item.id)}
            onClearFilters={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setCategoryFilter('all');
              if (prefs.hideReturned) updatePrefs({ hideReturned: false });
            }}
          />
        )}

        {activeTab === 'post' && (
          <PostItemView
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onCreateItem={handleCreateItem}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityView
            items={items}
            claims={claims}
            onSelectItem={(item) => setSelectedItemId(item.id)}
            onAcceptClaimAndReturn={handleAcceptClaimAndReturn}
            onDismissClaim={handleDismissClaim}
            onToggleItemReturned={handleToggleItemReturned}
            onDeleteItem={handleDeleteItem}
            onResetSampleData={handleResetSampleData}
            onClearAllData={handleClearAllData}
            onGoToPost={() => setActiveTab('post')}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (64px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 pb-safe"
      >
        <div className="grid grid-cols-3 h-16">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setActiveTab(nav.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                  active
                    ? 'text-neutral-900 dark:text-neutral-100'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.1 : 1.6} />
                  {nav.badge !== undefined && (
                    <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 text-[10px] font-medium tabular-nums flex items-center justify-center leading-none">
                      {nav.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium tracking-tight">{nav.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Item Detail Modal / Mobile Bottom Sheet */}
      <ItemDetailModal
        item={selectedItem}
        existingClaimForItem={existingClaimForSelected}
        incomingClaimsCount={incomingCountForSelected}
        prefs={prefs}
        onClose={() => setSelectedItemId(null)}
        onSubmitClaim={handleSubmitClaim}
        onMarkReturned={handleMarkItemReturned}
        onGoToActivity={() => setActiveTab('activity')}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
