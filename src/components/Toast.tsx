import React from 'react';
import { Check, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 -translate-x-1/2 bottom-20 md:bottom-6 z-50 w-[calc(100%-2rem)] max-w-sm animate-toast-in"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 border border-neutral-800 dark:border-neutral-200">
        <div className="flex items-center gap-2.5 text-sm font-medium min-w-0">
          <Check className="w-4 h-4 shrink-0" strokeWidth={2.2} />
          <span className="truncate">{toast.text}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 -mr-1 rounded-md opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
