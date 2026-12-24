import React, { useMemo, useState } from 'react';
import {
  Check,
  Inbox,
  RotateCcw,
  Send,
  Trash2,
  Package,
} from 'lucide-react';
import { formatRelativeTime } from '../lib/format';
import type { ClaimRecord, LostFoundItem } from '../types';
import { StatusBadge } from './StatusBadge';

type ActivitySubTab = 'posts' | 'incoming' | 'sent';

interface ActivityViewProps {
  items: LostFoundItem[];
  claims: ClaimRecord[];
  onSelectItem: (item: LostFoundItem) => void;
  onAcceptClaimAndReturn: (claimId: string, itemId: string) => void;
  onDismissClaim: (claimId: string) => void;
  onToggleItemReturned: (itemId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
  onGoToPost: () => void;
}

export const ActivityView: React.FC<ActivityViewProps> = ({
  items,
  claims,
  onSelectItem,
  onAcceptClaimAndReturn,
  onDismissClaim,
  onToggleItemReturned,
  onDeleteItem,
  onResetSampleData,
  onClearAllData,
  onGoToPost,
}) => {
  const [subTab, setSubTab] = useState<ActivitySubTab>('incoming');
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  const myPosts = useMemo(
    () => items.filter((i) => i.isOwnPost).sort((a, b) => b.createdAt - a.createdAt),
    [items]
  );

  const incomingClaims = useMemo(
    () => claims.filter((c) => !c.isOwnSubmission).sort((a, b) => b.createdAt - a.createdAt),
    [claims]
  );

  const sentClaims = useMemo(
    () => claims.filter((c) => c.isOwnSubmission).sort((a, b) => b.createdAt - a.createdAt),
    [claims]
  );

  const pendingIncomingCount = incomingClaims.filter((c) => c.status === 'pending').length;

  const findItem = (id: string) => items.find((i) => i.id === id);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-[28px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight">
          My activity
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Review verification responses, manage your posts, and track claims you sent.
        </p>
      </div>

      {/* Sub-navigation */}
      <div
        role="tablist"
        aria-label="Activity sections"
        className="inline-flex items-center p-1 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200/70 dark:border-neutral-800 w-full sm:w-auto"
      >
        {(
          [
            { id: 'incoming', label: 'Incoming', count: pendingIncomingCount },
            { id: 'posts', label: 'My Posts', count: myPosts.length },
            { id: 'sent', label: 'Sent Claims', count: sentClaims.length },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`flex-1 sm:flex-initial min-h-[40px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                active
                  ? 'bg-white dark:bg-zinc-800 text-neutral-900 dark:text-neutral-100 border border-neutral-200/80 dark:border-neutral-700'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 border border-transparent'
              }`}
            >
              {tab.label}
              <span className="ml-1.5 tabular-nums text-neutral-400 dark:text-neutral-500">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* INCOMING CLAIMS / MESSAGES */}
      {subTab === 'incoming' && (
        <div className="space-y-3">
          {incomingClaims.length === 0 ? (
            <EmptyActivity
              icon={<Inbox className="w-5 h-5" strokeWidth={1.6} />}
              title="No incoming claims yet"
              description="When another student responds to one of your lost or found posts, it will appear here for review."
            />
          ) : (
            incomingClaims.map((claim) => {
              const linked = findItem(claim.itemId);
              const isResolved = claim.status !== 'pending';

              return (
                <div
                  key={claim.id}
                  className={`p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-900/60 border border-neutral-200 dark:border-neutral-800 space-y-3.5 ${
                    claim.status === 'dismissed' ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <span>
                          {claim.kind === 'claim' ? 'Ownership claim' : 'Found report'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatRelativeTime(claim.createdAt)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => linked && onSelectItem(linked)}
                        disabled={!linked}
                        className="text-left text-[15px] font-semibold text-neutral-900 dark:text-neutral-100 hover:underline underline-offset-4 disabled:no-underline cursor-pointer disabled:cursor-default"
                      >
                        {claim.itemTitle}
                      </button>
                    </div>

                    {claim.status === 'accepted' ? (
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded-md border bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60">
                        Returned
                      </span>
                    ) : claim.status === 'dismissed' ? (
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded-md border bg-neutral-100 text-neutral-600 border-neutral-200 dark:bg-zinc-800 dark:text-neutral-400 dark:border-neutral-700">
                        Dismissed
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Awaiting review
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 p-3.5 rounded-lg bg-neutral-50 dark:bg-zinc-950 border border-neutral-200/70 dark:border-neutral-800/80">
                    “{claim.messageOrAnswer}”
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      From{' '}
                      <span className="font-medium text-neutral-900 dark:text-neutral-200">
                        {claim.senderName}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono">{claim.senderContact}</span>
                    </div>

                    {!isResolved && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onDismissClaim(claim.id)}
                          className="min-h-[40px] px-3.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() => onAcceptClaimAndReturn(claim.id, claim.itemId)}
                          className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Mark as Returned
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* MY POSTS */}
      {subTab === 'posts' && (
        <div className="space-y-3">
          {myPosts.length === 0 ? (
            <EmptyActivity
              icon={<Package className="w-5 h-5" strokeWidth={1.6} />}
              title="No posts yet"
              description="Items you report as lost or found will stay organized here so you can update or close them."
              actionLabel="Post an Item"
              onAction={onGoToPost}
            />
          ) : (
            myPosts.map((item) => {
              const relatedPending = incomingClaims.filter(
                (c) => c.itemId === item.id && c.status === 'pending'
              ).length;

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-900/60 border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    item.status === 'returned' ? 'opacity-75' : ''
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge type={item.type} status={item.status} />
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {item.location} · {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="block text-left text-[15px] font-semibold text-neutral-900 dark:text-neutral-100 hover:underline underline-offset-4 truncate max-w-full cursor-pointer"
                    >
                      {item.title}
                    </button>
                    {relatedPending > 0 && (
                      <button
                        type="button"
                        onClick={() => setSubTab('incoming')}
                        className="text-xs font-medium text-neutral-700 dark:text-neutral-300 underline underline-offset-4 cursor-pointer"
                      >
                        {relatedPending} pending{' '}
                        {relatedPending === 1 ? 'response' : 'responses'} to review
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleItemReturned(item.id)}
                      className="min-h-[40px] px-3.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {item.status === 'returned' ? 'Reopen' : 'Mark as Returned'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-900/70 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SENT CLAIMS */}
      {subTab === 'sent' && (
        <div className="space-y-3">
          {sentClaims.length === 0 ? (
            <EmptyActivity
              icon={<Send className="w-5 h-5" strokeWidth={1.6} />}
              title="No submitted claims"
              description="When you answer a verification check or report finding a lost item, you can track it here."
            />
          ) : (
            sentClaims.map((claim) => {
              const linked = findItem(claim.itemId);
              return (
                <div
                  key={claim.id}
                  className="p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-900/60 border border-neutral-200 dark:border-neutral-800 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <span>
                          {claim.kind === 'claim' ? 'Claim sent' : 'Found note sent'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatRelativeTime(claim.createdAt)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => linked && onSelectItem(linked)}
                        disabled={!linked}
                        className="text-left text-[15px] font-semibold text-neutral-900 dark:text-neutral-100 hover:underline underline-offset-4 disabled:no-underline cursor-pointer disabled:cursor-default"
                      >
                        {claim.itemTitle}
                      </button>
                    </div>
                    <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 capitalize">
                      {claim.status}
                    </span>
                  </div>

                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    “{claim.messageOrAnswer}”
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Discreet demo data utility footer */}
      <div className="pt-8 mt-8 border-t border-neutral-200 dark:border-neutral-800">
        {confirmAction ? (
          <div className="p-4 rounded-xl bg-neutral-100/80 dark:bg-zinc-900 border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-neutral-700 dark:text-neutral-300">
              {confirmAction === 'clear'
                ? 'This will remove all items and claims saved in your browser.'
                : 'This will replace current local data with the 8 sample campus items.'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="min-h-[38px] px-3 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmAction === 'clear') {
                    onClearAllData();
                  } else {
                    onResetSampleData();
                  }
                  setConfirmAction(null);
                }}
                className="min-h-[38px] px-3.5 rounded-lg text-xs font-medium bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400">
            <span>All data is stored locally in your browser.</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setConfirmAction('reset')}
                className="inline-flex items-center gap-1.5 min-h-[36px] hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset sample data
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction('clear')}
                className="inline-flex items-center gap-1.5 min-h-[36px] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear demo data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function EmptyActivity({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-16 px-4 text-center rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-white/50 dark:bg-zinc-900/20 flex flex-col items-center">
      <div className="w-11 h-11 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-400 mb-3">
        {icon}
      </div>
      <h2 className="text-base font-medium text-neutral-900 dark:text-neutral-100">{title}</h2>
      <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 min-h-[44px] px-4 rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 text-sm font-medium transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
