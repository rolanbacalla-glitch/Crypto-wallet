import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

interface ConfirmButtonProps {
  label: string;
  confirmLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  confirmClassName?: string;
}

/**
 * Two-step inline confirmation button that avoids blocking window.confirm dialogs
 * inside sandboxed iframes and prevents accidental destructive resets.
 */
export function ConfirmButton({
  label,
  confirmLabel = 'Confirm?',
  onConfirm,
  disabled = false,
  icon,
  className = '',
  confirmClassName = 'bg-red-600 hover:bg-red-500 text-white border border-red-500/60',
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 4500);
    return () => window.clearTimeout(timer);
  }, [armed]);

  if (armed) {
    return (
      <div className="inline-flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setArmed(false);
            onConfirm();
          }}
          className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors focus-ring ${confirmClassName}`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>{confirmLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => setArmed(false)}
          aria-label="Cancel action"
          className="px-2.5 py-2 rounded-lg text-xs font-medium glass-btn inline-flex items-center gap-1 whitespace-nowrap focus-ring"
        >
          <X className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setArmed(true)}
      className={`${className} disabled:opacity-45`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
