import React, { useId } from 'react';

export interface CryptoBrandIconProps {
  symbol: string;
  size?: number;
  shape?: 'circle' | 'rounded';
  className?: string;
}

export function CryptoBrandIcon({
  symbol,
  size = 36,
  shape = 'circle',
  className = '',
}: CryptoBrandIconProps) {
  const uid = useId().replace(/:/g, '');
  const key = symbol.trim().toUpperCase();
  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  return (
    <div
      style={{ width: size, height: size }}
      className={`${radiusClass} overflow-hidden shrink-0 select-none inline-flex items-center justify-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)] ${className}`}
      aria-hidden="true"
    >
      {/* BITCOIN (BTC) — Official Bitcoin Orange #F7931A */}
      {key === 'BTC' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#F7931A" />
          <g transform="rotate(14 16 16)">
            <path
              d="M21.8 14.3c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.6-.4-.7 2.6c-.4-.1-.9-.2-1.3-.3l.7-2.6-1.6-.4-.7 2.7c-.3-.1-.7-.2-1-.2l-2.2-.6-.4 1.7s1.2.3 1.2.3c.6.2.8.6.7.9l-.7 3c.1 0 .2.1.3.1l-.3-.1-1 4.1c-.1.2-.3.5-.7.4 0 0-1.2-.3-1.2-.3l-.8 1.8 2.1.5c.4.1.8.2 1.1.3l-.7 2.7 1.6.4.7-2.7c.4.1.9.2 1.3.3l-.7 2.7 1.6.4.7-2.7c2.8.5 4.9.3 5.8-2.2.7-2 0-3.2-1.5-4 1.1-.3 1.9-1 2.1-2.5zm-3.7 5.2c-.5 2-3.9.9-5 .7l.9-3.6c1.1.3 4.6.8 4.1 2.9zm.5-5.3c-.5 1.8-3.3.9-4.2.7l.8-3.2c.9.2 3.9.7 3.4 2.5z"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      )}

      {/* WRAPPED BITCOIN (WBTC) — Official Charcoal #282138 + Amber Ring #F09242 */}
      {key === 'WBTC' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#282138" />
          <circle
            cx="16"
            cy="16"
            r="12.2"
            stroke="#F09242"
            strokeWidth="1.8"
            strokeDasharray="16 3.2"
          />
          <path
            d="M20.3 14.7c.2-1.5-.9-2.3-2.5-2.8l.5-2-1.2-.3-.5 1.9c-.3-.1-.6-.1-1-.2l.5-2-1.2-.3-.5 2c-.3-.1-.5-.1-.8-.2l-1.6-.4-.3 1.3s.9.2.9.2c.5.1.6.4.5.7l-.5 2.2.2.1-.2-.1-.8 3c-.1.1-.2.4-.5.3l-.9-.2-.6 1.4 1.5.4c.3.1.6.1.8.2l-.5 2 1.2.3.5-2c.3.1.6.2 1 .2l-.5 2 1.2.3.5-2c2.1.4 3.6.2 4.3-1.6.5-1.5 0-2.4-1.1-2.9.8-.2 1.4-.7 1.6-1.9zm-2.8 3.9c-.4 1.5-2.9.7-3.7.5l.7-2.7c.8.2 3.4.6 3 2.2zm.4-3.9c-.3 1.4-2.4.7-3.1.5l.6-2.4c.7.2 2.9.5 2.5 1.9z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* ETHEREUM (ETH) — Official Ethereum Indigo #627EEA + Multi-Faceted Diamond */}
      {key === 'ETH' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#627EEA" />
          <path d="M16 5.5v7.78l6.58 2.94L16 5.5z" fill="#FFFFFF" fillOpacity="0.62" />
          <path d="M16 5.5L9.42 16.22 16 13.28V5.5z" fill="#FFFFFF" />
          <path d="M16 21.18v5.32l6.58-9.11L16 21.18z" fill="#FFFFFF" fillOpacity="0.62" />
          <path d="M16 26.5v-5.32l-6.58-3.79L16 26.5z" fill="#FFFFFF" />
          <path d="M16 19.95l6.58-3.73L16 13.28v6.67z" fill="#FFFFFF" fillOpacity="0.22" />
          <path d="M9.42 16.22L16 19.95v-6.67l-6.58 2.94z" fill="#FFFFFF" fillOpacity="0.62" />
        </svg>
      )}

      {/* SOLANA (SOL) — Official Obsidian + Cyan/Violet 3-Bar Gradient Mark */}
      {key === 'SOL' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <defs>
            <linearGradient id={`sol-g-${uid}`} x1="7" y1="25" x2="25" y2="7" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00FFA3" />
              <stop offset="50%" stopColor="#03E1FF" />
              <stop offset="100%" stopColor="#DC1FFF" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" fill="#0B0E17" />
          <path
            d="M10.1 20.6c.16-.16.38-.25.61-.25h13.72c.38 0 .58.46.3.74l-2.83 2.83c-.16.16-.38.25-.61.25H7.57c-.38 0-.58-.46-.3-.74l2.83-2.83z"
            fill={`url(#sol-g-${uid})`}
          />
          <path
            d="M10.1 8.08c.16-.16.38-.25.61-.25h13.72c.38 0 .58.46.3.74l-2.83 2.83c-.16.16-.38.25-.61.25H7.57c-.38 0-.58-.46-.3-.74l2.83-2.83z"
            fill={`url(#sol-g-${uid})`}
          />
          <path
            d="M21.9 14.3c-.16-.16-.38-.25-.61-.25H7.57c-.38 0-.58.46-.3.74l2.83 2.83c.16.16.38.25.61.25h13.72c.38 0 .58-.46.3-.74l-2.83-2.83z"
            fill={`url(#sol-g-${uid})`}
          />
        </svg>
      )}

      {/* USD COIN (USDC) — Official Circle Blue #2775CA + Authentic Arcs & $ Emblem */}
      {key === 'USDC' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#2775CA" />
          <path
            d="M13.1 7.65A8.8 8.8 0 0 0 13.1 24.35"
            stroke="#FFFFFF"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M18.9 7.65A8.8 8.8 0 0 1 18.9 24.35"
            stroke="#FFFFFF"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M16 9.8v12.4M18.4 13.1c0-1.15-1.05-1.9-2.4-1.9-1.4 0-2.35.72-2.35 1.8 0 1.15.9 1.62 2.35 1.95 1.55.35 2.55.82 2.55 2.15 0 1.25-1.08 2.05-2.6 2.05-1.5 0-2.5-.8-2.6-1.95"
            stroke="#FFFFFF"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* TETHER (USDT) — Official Tether Emerald #26A17B + Authentic Ringed T */}
      {key === 'USDT' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#26A17B" />
          <path
            d="M17.9 17.05v-.01c-.11.01-.66.04-1.88.04-0.98 0-1.67-.03-1.91-.04v.01c-3.78-.17-6.6-.82-6.6-1.6 0-.78 2.82-1.43 6.6-1.6v2.55c.25.02.95.06 1.93.06 1.17 0 1.76-.05 1.86-.06v-2.55c3.77.17 6.58.82 6.58 1.6 0 .78-2.81 1.43-6.58 1.6zm0-3.47v-2.28h5.12V8.2H8.98v3.1h5.12v2.28c-4.27.2-7.48 1.04-7.48 2.06 0 1.02 3.21 1.86 7.48 2.06v7.38h3.8v-7.38c4.26-.2 7.46-1.04 7.46-2.06 0-1.02-3.2-1.86-7.46-2.06z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* TRON (TRX) — Official Tron Crimson #EB0029 + Geometric Polygon Mark */}
      {key === 'TRX' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#EB0029" />
          <path
            d="M8.3 8.1l15.8 2.95-9.05 13.7L8.3 8.1zm1.8 1.4l5.05 12.1 1.7-7.85L10.1 9.5zm8.15 4.4l4.1-2.2-9.65-1.8 5.55 4zm-.35 1.35l-1.5 6.9 6.35-9.6-4.85 2.7z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* POLKADOT (DOT) — Official Polkadot Magenta #E6007A + 6-Ellipse Ring */}
      {key === 'DOT' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#E6007A" />
          <ellipse cx="16" cy="8.2" rx="3.45" ry="2.25" fill="#FFFFFF" />
          <ellipse cx="16" cy="23.8" rx="3.45" ry="2.25" fill="#FFFFFF" />
          <ellipse cx="9.25" cy="12.1" rx="2.25" ry="3.45" transform="rotate(-30 9.25 12.1)" fill="#FFFFFF" />
          <ellipse cx="22.75" cy="19.9" rx="2.25" ry="3.45" transform="rotate(-30 22.75 19.9)" fill="#FFFFFF" />
          <ellipse cx="22.75" cy="12.1" rx="2.25" ry="3.45" transform="rotate(30 22.75 12.1)" fill="#FFFFFF" />
          <ellipse cx="9.25" cy="19.9" rx="2.25" ry="3.45" transform="rotate(30 9.25 19.9)" fill="#FFFFFF" />
        </svg>
      )}

      {/* BNB (BNB) — Official BNB Gold #F3BA2F + Authentic Diamond Emblem */}
      {key === 'BNB' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#F3BA2F" />
          <path
            d="M16 6.8l2.75 2.75 4.05 4.05-2.1 2.1L16 11l-4.7 4.7-2.1-2.1 6.8-6.8zm-9.2 9.2l2.1-2.1 2.1 2.1-2.1 2.1-2.1-2.1zm9.2 9.2l-6.8-6.8 2.1-2.1L16 21l4.7-4.7 2.1 2.1-6.8 6.8zm9.2-9.2l-2.1 2.1-2.1-2.1 2.1-2.1 2.1 2.1zm-9.2-2.25L18.25 16 16 18.25 13.75 16 16 13.75z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* POLYGON (MATIC / POL) — Official Polygon Purple #8247E5 + Infinity Hexagons */}
      {(key === 'MATIC' || key === 'POL') && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#8247E5" />
          <path
            d="M21.05 12.45c-.38-.22-.86-.22-1.24 0l-2.85 1.65-1.93 1.12-2.85 1.65c-.38.22-.86.22-1.24 0l-2.25-1.3c-.38-.22-.62-.63-.62-1.08v-2.6c0-.44.24-.85.62-1.08l2.25-1.3c.38-.22.86-.22 1.24 0l2.25 1.3c.38.22.62.63.62 1.08v1.65l1.93-1.12V10.8c0-.44-.24-.85-.62-1.08l-4.18-2.42c-.38-.22-.86-.22-1.24 0L6.76 9.72c-.38.22-.62.63-.62 1.08v4.84c0 .44.24.85.62 1.08l4.18 2.42c.38.22.86.22 1.24 0l2.85-1.65 1.93-1.12 2.85-1.65c.38-.22.86-.22 1.24 0l2.25 1.3c.38.22.62.63.62 1.08v2.6c0 .44-.24.85-.62 1.08l-2.25 1.3c-.38.22-.86.22-1.24 0l-2.25-1.3c-.38-.22-.62-.63-.62-1.08v-1.65l-1.93 1.12v1.72c0 .44.24.85.62 1.08l4.18 2.42c.38.22.86.22 1.24 0l4.18-2.42c.38-.22.62-.63.62-1.08v-4.84c0-.44-.24-.85-.62-1.08l-4.18-2.42z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* CHAINLINK (LINK) — Official Chainlink Blue #375BD2 + Authentic Hollow Hexagon */}
      {key === 'LINK' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#375BD2" />
          <path
            d="M16 6.4l-8.3 4.8v9.6L16 25.6l8.3-4.8v-9.6L16 6.4zm4.85 12.4L16 21.6l-4.85-2.8v-5.6L16 10.4l4.85 2.8v5.6z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* ROCKET POOL ETH (rETH) — Official Rocket Pool Coral-Amber Gradient + Rocket Emblem */}
      {key === 'RETH' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <defs>
            <linearGradient id={`reth-g-${uid}`} x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF6B4A" />
              <stop offset="100%" stopColor="#FFB86C" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" fill={`url(#reth-g-${uid})`} />
          <path
            d="M16 6.2c2.9 2.3 4.5 5.6 4.5 9.3 0 1.4-.3 2.8-.8 4.1l2.5 2.2-1.4 1.6-3.1-1.3c-.6.3-1.1.4-1.7.4s-1.1-.1-1.7-.4l-3.1 1.3-1.4-1.6 2.5-2.2c-.5-1.3-.8-2.7-.8-4.1 0-3.7 1.6-7 4.5-9.3zm0 5.1a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2zm-1.4 12.1h2.8L16 26.2l-1.4-2.8z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* ARBITRUM (ARB) — Official Arbitrum Navy #213147 + Blue/White Hex Shield & Stripes */}
      {key === 'ARB' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#213147" />
          <path
            d="M16 5.2l9.3 5.4v10.8L16 26.8l-9.3-5.4V10.6L16 5.2z"
            stroke="#96BEDC"
            strokeWidth="1.5"
            fill="#213147"
          />
          <path d="M16.9 10.2l4.7 12.1-2.2 1.2-3.7-9.6-1.5 3.9-1.7-2.6 2.5-5h1.9z" fill="#FFFFFF" />
          <path d="M13.5 15.8l-2.6 6.7 2.1 1.2 2.1-5.5-1.6-2.4z" fill="#FFFFFF" />
          <path d="M19.8 11.4l4.1 9.5-1.9 1.1-3.4-8 1.2-2.6z" fill="#12AAFF" />
          <path d="M17.3 16.9l2.4 5.9-1.9 1.1-1.7-4.3 1.2-2.7z" fill="#12AAFF" />
        </svg>
      )}

      {/* UNISWAP (UNI) — Official Uniswap Magenta #FF007A + Iconic Unicorn Silhouette */}
      {key === 'UNI' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#FF007A" />
          <path
            d="M10.2 7.2l4.5 5.4c1.2-.5 2.7-.5 4 .1 1.6.8 2.8 2.4 3.1 4.4.3 1.8-.3 3.7-1.4 5.1-.4.5-1.1.4-1.3-.2-.3-.9-.9-1.7-1.9-2.1-.6-.2-1.2-.2-1.8-.1l-.6 2.4c-.2.7-1 .9-1.6.5-1.6-1.1-2.5-2.8-2.4-4.7l-1.9.7c-.7.2-1.3-.4-1.1-1.1l.7-2.6c.4-1.3 1.2-2.4 2.2-3.2L9.4 8.2c-.3-.4 0-1.1.8-1zm4.6 7.5a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* HIGH-CONVICTION RWA / AI SLEEVE (OTHER) — Institutional Violet + Layered Nodes */}
      {key === 'OTHER' && (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" fill="#7C3AED" />
          <path
            d="M16 7.5l7.5 4.3-7.5 4.3-7.5-4.3L16 7.5zM8.5 16.1l7.5 4.3 7.5-4.3M8.5 20.4l7.5 4.3 7.5-4.3"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Fallback for any custom user ticker */}
      {![
        'BTC',
        'WBTC',
        'ETH',
        'SOL',
        'USDC',
        'USDT',
        'TRX',
        'DOT',
        'BNB',
        'MATIC',
        'POL',
        'LINK',
        'RETH',
        'ARB',
        'UNI',
        'OTHER',
      ].includes(key) && (
        <div className="w-full h-full bg-[#243461] text-white flex items-center justify-center font-display font-bold uppercase text-[10px]">
          {symbol.slice(0, 3)}
        </div>
      )}
    </div>
  );
}
