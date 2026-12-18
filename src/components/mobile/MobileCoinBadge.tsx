import React from 'react';
import { Lock } from 'lucide-react';

interface MobileCoinBadgeProps {
  symbol: string;
  size?: number;
  locked?: boolean;
  className?: string;
}

const COIN_STYLES: Record<string, { bg: string; fg: string }> = {
  BTC: { bg: '#F7931A', fg: '#FFFFFF' },
  WBTC: { bg: '#F7931A', fg: '#FFFFFF' },
  ETH: { bg: '#2B95FF', fg: '#FFFFFF' },
  TRX: { bg: '#EF1C2E', fg: '#FFFFFF' },
  DOT: { bg: '#E6007A', fg: '#FFFFFF' },
  USDT: { bg: '#26A17B', fg: '#FFFFFF' },
  USDC: { bg: '#2775CA', fg: '#FFFFFF' },
  BNB: { bg: '#EAB308', fg: '#FFFFFF' },
  MATIC: { bg: '#7B3FE4', fg: '#FFFFFF' },
  SOL: { bg: '#8B5CF6', fg: '#FFFFFF' },
  LINK: { bg: '#2A5ADA', fg: '#FFFFFF' },
  rETH: { bg: '#F97316', fg: '#FFFFFF' },
  ARB: { bg: '#1D9BF0', fg: '#FFFFFF' },
  UNI: { bg: '#FF007A', fg: '#FFFFFF' },
};

export function MobileCoinBadge({
  symbol,
  size = 38,
  locked = false,
  className = '',
}: MobileCoinBadgeProps) {
  const palette = COIN_STYLES[symbol] || { bg: '#26345C', fg: '#FFFFFF' };
  const glyphSize = Math.round(size * 0.54);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <div
        style={{ backgroundColor: palette.bg, color: palette.fg }}
        className="w-full h-full rounded-full flex items-center justify-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.28)]"
      >
        {(symbol === 'BTC' || symbol === 'WBTC') && (
          <span
            style={{ fontSize: Math.round(size * 0.48) }}
            className="font-display font-bold leading-none -rotate-6"
          >
            ₿
          </span>
        )}
        {symbol === 'ETH' && (
          <svg width={glyphSize} height={glyphSize} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L5.8 12.2L12 15.8L18.2 12.2L12 2ZM12 17.3L5.8 13.7L12 22L18.2 13.7L12 17.3Z" />
          </svg>
        )}
        {symbol === 'TRX' && (
          <svg width={glyphSize} height={glyphSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
            <path d="M4 5.5L19.5 8.5L11.2 20L4 5.5Z" />
            <path d="M4 5.5L12.6 11.2L19.5 8.5" />
            <path d="M12.6 11.2L11.2 20" />
          </svg>
        )}
        {symbol === 'DOT' && (
          <svg width={glyphSize} height={glyphSize} viewBox="0 0 24 24" fill="currentColor">
            <ellipse cx="12" cy="5" rx="3" ry="2.1" />
            <ellipse cx="12" cy="19" rx="3" ry="2.1" />
            <ellipse cx="6" cy="8.5" rx="2.1" ry="3" transform="rotate(-30 6 8.5)" />
            <ellipse cx="18" cy="15.5" rx="2.1" ry="3" transform="rotate(-30 18 15.5)" />
            <ellipse cx="18" cy="8.5" rx="2.1" ry="3" transform="rotate(30 18 8.5)" />
            <ellipse cx="6" cy="15.5" rx="2.1" ry="3" transform="rotate(30 6 15.5)" />
          </svg>
        )}
        {symbol === 'USDT' && (
          <span style={{ fontSize: Math.round(size * 0.48) }} className="font-display font-bold leading-none">
            ₮
          </span>
        )}
        {symbol === 'USDC' && (
          <span style={{ fontSize: Math.round(size * 0.48) }} className="font-display font-bold leading-none">
            $
          </span>
        )}
        {symbol === 'BNB' && (
          <svg width={glyphSize} height={glyphSize} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 4L7.5 8.5L9.3 10.3L12 7.6L14.7 10.3L16.5 8.5L12 4ZM4.5 12L6.3 10.2L8.1 12L6.3 13.8L4.5 12ZM12 20L16.5 15.5L14.7 13.7L12 16.4L9.3 13.7L7.5 15.5L12 20ZM19.5 12L17.7 13.8L15.9 12L17.7 10.2L19.5 12ZM12 10.2L13.8 12L12 13.8L10.2 12L12 10.2Z" />
          </svg>
        )}
        {symbol === 'MATIC' && (
          <svg width={glyphSize} height={glyphSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.5 14.5L7 16L4 14.2V10.5L7 8.8L10 10.5V15.5L13 17.2L16 15.5L19 13.8V10L16 8.2L13.5 9.7" />
          </svg>
        )}
        {symbol !== 'BTC' &&
          symbol !== 'WBTC' &&
          symbol !== 'ETH' &&
          symbol !== 'TRX' &&
          symbol !== 'DOT' &&
          symbol !== 'USDT' &&
          symbol !== 'USDC' &&
          symbol !== 'BNB' &&
          symbol !== 'MATIC' && (
            <span
              style={{ fontSize: Math.max(9, Math.round(size * 0.3)) }}
              className="font-display font-bold uppercase tracking-tight"
            >
              {symbol.slice(0, 3)}
            </span>
          )}
      </div>
      {locked && (
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#090E21] border border-[#22325A] flex items-center justify-center text-[#98A6C7]">
          <Lock className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
}
