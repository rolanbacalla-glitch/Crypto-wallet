import React from 'react';
import { Lock } from 'lucide-react';
import { CryptoBrandIcon } from '../CryptoBrandIcon';

interface MobileCoinBadgeProps {
  symbol: string;
  size?: number;
  locked?: boolean;
  className?: string;
}

export function MobileCoinBadge({
  symbol,
  size = 38,
  locked = false,
  className = '',
}: MobileCoinBadgeProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <CryptoBrandIcon symbol={symbol} size={size} shape="circle" />
      {locked && (
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white dark:bg-[#090E21] border border-slate-200 dark:border-[#22325A] flex items-center justify-center text-slate-600 dark:text-[#98A6C7]">
          <Lock className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
}
