import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { formatDateTime, formatRelativeTime } from '../lib/format';
import type { ClaimRecord, LostFoundItem, UserPreferences } from '../types';
import { ItemMedia } from './CategoryMedia';
import { StatusBadge } from './StatusBadge';

interface ItemDetailModalProps {
  item: LostFoundItem | null;
  existingClaimForItem?: ClaimRecord;
  incomingClaimsCount: number;
  prefs: UserPreferences;
  onClose: () => void;
  onSubmitClaim: (payload: {
    item: LostFoundItem;
    senderName: string;
    senderContact: string;
    messageOrAnswer: string;
  }) => void;
  onMarkReturned: (itemId: string) => void;
  onGoToActivity: () => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  existingClaimForItem,
  incomingClaimsCount,
  prefs,
  onClose,
  onSubmitClaim,
  onMarkReturned,
  onGoToActivity,
}) => {
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [messageOrAnswer, setMessageOrAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setShowClaimForm(false);
    setError(null);
    setJustSubmitted(false);
    setSenderName(prefs.defaultName === 'You' ? '' : prefs.defaultName);
    setSenderContact('');
    setMessageOrAnswer('');
  }, [item?.id, prefs.defaultName]);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [item, onClose]);

  useEffect(() => {
    if (showClaimForm && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showClaimForm]);

  if (!item) return null;

  const isFound = item.type === 'found';
  const isReturned = item.status === 'returned';
  const hasSubmitted = Boolean(existingClaimForItem) || justSubmitted;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (messageOrAnswer.trim().length < 4) {
      setError(
        isFound
          ? 'Please provide a clear answer to help verify ownership.'
          : 'Please include where you left the item or how to meet.'
      );
      return;
    }
    if (!senderName.trim()) {
      setError('Please enter your first name so the poster knows who to meet.');
      return;
    }
    if (!senderContact.trim()) {
      setError('Please provide a college email or roll number for follow-up.');
      return;
    }

    onSubmitClaim({
      item,
      senderName: senderName.trim(),
      senderContact: senderContact.trim(),
      messageOrAnswer: messageOrAnswer.trim(),
    });
    setJustSubmitted(true);
    setShowClaimForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6 bg-black/45 dark:bg-black/65 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full md:max-w-xl max-h-[90vh] md:max-h-[85vh] flex flex-col bg-white dark:bg-zinc-950 border-t md:border border-neutral-200 dark:border-neutral-800 rounded-t-2xl md:rounded-2xl overflow-hidden animate-sheet-up md:animate-modal-in">
        {/* Mobile grab handle */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-9 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700" />
        </div>

        {/* Modal header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <StatusBadge type={item.type} status={item.status} />
            <span className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
              {item.category}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">{formatRelativeTime(item.createdAt)}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close item details"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 py-5 space-y-5 flex-1">
          <ItemMedia
            src={item.photoDataUrl}
            alt={item.title}
            category={item.category}
            isReturned={isReturned}
            aspectClassName="aspect-[16/10]"
            roundedClassName="rounded-xl"
          />

          <div className="space-y-1.5">
            <h2
              id="item-detail-title"
              className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-snug"
            >
              {item.title}
            </h2>
            {isReturned && (
              <p className="text-xs text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                This item has been marked as returned to its owner.
              </p>
            )}
          </div>

          <p className="text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            {item.description}
          </p>

          {/* Structured metadata rows with hairline dividers */}
          <dl className="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800 text-sm">
            <div className="py-3 flex items-start justify-between gap-4">
              <dt className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 shrink-0">
                <MapPin className="w-4 h-4" />
                Location
              </dt>
              <dd className="text-right text-neutral-900 dark:text-neutral-100">
                <div className="font-medium">{item.location}</div>
                {item.spotDetail && (
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {item.spotDetail}
                  </div>
                )}
              </dd>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 shrink-0">
                <Clock className="w-4 h-4" />
                {isFound ? 'Found on' : 'Last seen'}
              </dt>
              <dd className="text-right text-neutral-900 dark:text-neutral-100 tabular-nums">
                {formatDateTime(item.occurredAt)}
              </dd>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 shrink-0">
                <User className="w-4 h-4" />
                Posted by
              </dt>
              <dd className="text-right text-neutral-900 dark:text-neutral-100">
                {item.posterName}
                <span className="mx-1.5 text-neutral-400" aria-hidden="true">
                  ·
                </span>
                <span className="text-neutral-600 dark:text-neutral-400">
                  {item.posterDepartment}
                </span>
              </dd>
            </div>

            {item.contactPreference === 'masked-contact' && item.maskedContact && (
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 shrink-0">
                  <Mail className="w-4 h-4" />
                  Contact
                </dt>
                <dd className="text-right font-mono text-xs text-neutral-800 dark:text-neutral-200">
                  {item.maskedContact}
                </dd>
              </div>
            )}
          </dl>

          {/* Anti-scam verification hint for Found items */}
          {isFound && item.verificationQuestion && !isReturned && !item.isOwnPost && !showClaimForm && !hasSubmitted && (
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-neutral-500 dark:text-neutral-400" />
              <div>
                <span className="font-medium text-neutral-900 dark:text-neutral-200">
                  Ownership check required:{' '}
                </span>
                To prevent false claims, you will answer a quick verification question from{' '}
                {item.posterName}.
              </div>
            </div>
          )}

          {/* Inline Claim / Found Report Form */}
          {showClaimForm && !isReturned && (
            <form
              onSubmit={handleSubmit}
              className="p-4 rounded-xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-neutral-800 space-y-4"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {isFound ? 'Verify ownership' : 'Send a found note'}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {isFound
                    ? item.verificationQuestion ||
                      'Describe a distinguishing mark, sticker, or detail only the owner would know.'
                    : 'Let the owner know where you found it or where it can be collected (e.g., Security Gate 1).'}
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="claim-message"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
                >
                  {isFound ? 'Your answer' : 'Message & pickup spot'}
                </label>
                <textarea
                  ref={inputRef}
                  id="claim-message"
                  rows={3}
                  value={messageOrAnswer}
                  onChange={(e) => setMessageOrAnswer(e.target.value)}
                  placeholder={
                    isFound
                      ? 'Enter the exact detail to confirm it belongs to you...'
                      : 'e.g., Handed over to Security Gate 1 desk around 4:15 PM.'
                  }
                  className="w-full px-3 py-2.5 text-sm rounded-lg bg-white dark:bg-zinc-950 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="claim-name"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Your name
                  </label>
                  <input
                    id="claim-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="First name"
                    className="w-full h-11 px-3 text-sm rounded-lg bg-white dark:bg-zinc-950 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="claim-contact"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    College email or roll no.
                  </label>
                  <input
                    id="claim-contact"
                    type="text"
                    value={senderContact}
                    onChange={(e) => setSenderContact(e.target.value)}
                    placeholder="e.g., CS23B042"
                    className="w-full h-11 px-3 text-sm rounded-lg bg-white dark:bg-zinc-950 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowClaimForm(false);
                    setError(null);
                  }}
                  className="min-h-[44px] px-4 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 text-sm font-medium rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                >
                  {isFound ? 'Submit Claim' : 'Send Note'}
                </button>
              </div>
            </form>
          )}

          {/* Already submitted confirmation */}
          {hasSubmitted && !item.isOwnPost && (
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                <Lock className="w-4 h-4 shrink-0 text-neutral-500" />
                <span>
                  {isFound
                    ? 'Claim submitted — track status in My Activity.'
                    : 'Note sent — view it in My Activity.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToActivity();
                }}
                className="text-xs font-medium text-neutral-900 dark:text-neutral-100 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                View
              </button>
            </div>
          )}
        </div>

        {/* Sticky action footer */}
        {!showClaimForm && (
          <div className="px-5 py-3.5 pb-safe border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-zinc-950 flex items-center justify-end gap-2.5 shrink-0">
            {item.isOwnPost ? (
              <>
                {incomingClaimsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToActivity();
                    }}
                    className="flex-1 min-h-[44px] px-4 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                  >
                    Review {incomingClaimsCount}{' '}
                    {incomingClaimsCount === 1 ? 'response' : 'responses'}
                  </button>
                )}
                {!isReturned && (
                  <button
                    type="button"
                    onClick={() => onMarkReturned(item.id)}
                    className="flex-1 min-h-[44px] px-5 text-sm font-medium rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    Mark as Returned
                  </button>
                )}
              </>
            ) : !isReturned && !hasSubmitted ? (
              <button
                type="button"
                onClick={() => setShowClaimForm(true)}
                className="w-full min-h-[44px] px-5 text-sm font-medium rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 cursor-pointer"
              >
                {isFound ? 'This is Mine' : 'I Found This'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                Close
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
