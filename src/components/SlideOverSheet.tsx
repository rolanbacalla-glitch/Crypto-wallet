import React, { useEffect } from 'react';
import { useIsMobileViewport } from '../motion/appleMotion';

export interface SlideOverSheetProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  /** Desktop edge; on mobile (<640px), 'right' adapts into an iOS bottom sheet while 'left' stays a left edge drawer. */
  side?: 'right' | 'left';
  maxWidthClass?: string;
  zIndexClass?: string;
  children: React.ReactNode;
}

export function SlideOverSheet({
  open,
  onClose,
  ariaLabel,
  side = 'right',
  maxWidthClass = 'sm:max-w-[520px]',
  zIndexClass = 'z-50',
  children,
}: SlideOverSheetProps) {
  const isMobile = useIsMobileViewport(640);

  // iOS presentation: action pop-outs rise as bottom sheets on mobile; nav drawer slides from left edge.
  const isBottomSheet = isMobile && side === 'right';

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const containerAlignment = isBottomSheet
    ? 'items-end justify-center'
    : side === 'right'
      ? 'items-stretch justify-end'
      : 'items-stretch justify-start';

  const panelClasses = isBottomSheet
    ? 'w-full max-h-[92dvh] rounded-t-[24px] border-t border-x border-hairline glass-sheet animate-sheet-in-bottom'
    : side === 'right'
      ? `w-full ${maxWidthClass} h-full border-l border-hairline glass-sheet animate-sheet-in-right`
      : `w-64 max-w-[82vw] h-full border-r border-hairline glass-sheet animate-sheet-in-left`;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex ${containerAlignment}`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      {/* Dimmed Scrim */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/45 dark:bg-black/65 animate-backdrop-in"
      />

      {/* Hardware-Accelerated Slide-In Sheet Surface */}
      <div
        className={`relative z-10 flex flex-col overflow-hidden ${panelClasses}`}
      >
        {/* Native iOS Grabber Indicator on Mobile Bottom Sheets */}
        {isBottomSheet && (
          <div
            className="pt-2.5 pb-1 flex justify-center shrink-0"
            aria-hidden="true"
          >
            <div className="w-10 h-1 rounded-full bg-slate-400/50 dark:bg-white/25" />
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
