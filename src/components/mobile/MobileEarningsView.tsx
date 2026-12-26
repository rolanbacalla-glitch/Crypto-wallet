import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { formatFiat } from '../../data/initialWalletData';
import {
  EARN_BAR_SERIES,
  FEATURED_EARN_OFFERS,
  MOBILE_EARN_POSITIONS,
  type EarnTimeframe,
  type FeaturedEarnOffer,
  type MobileEarnPosition,
} from '../../data/mobileMarketData';
import { AppFooter } from '../AppFooter';
import { MobileCoinBadge } from './MobileCoinBadge';

interface MobileEarningsViewProps {
  onBack: () => void;
  onSelectPosition?: (pos: MobileEarnPosition) => void;
  onOpenSettings?: () => void;
}

const EARN_TIMEFRAMES: EarnTimeframe[] = ['W', 'M', '6M', 'Y'];

export function MobileEarningsView({
  onBack,
  onSelectPosition,
  onOpenSettings,
}: MobileEarningsViewProps) {
  const { settings, openActionDrawer, addToast } = useWallet();
  const [subTab, setSubTab] = useState<'my_earn' | 'discover'>('my_earn');
  const [timeframe, setTimeframe] = useState<EarnTimeframe>('Y');
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);

  const totalEarnUsd = MOBILE_EARN_POSITIONS.reduce((sum, p) => sum + p.valueUsd, 0);
  const currentSeries = EARN_BAR_SERIES[timeframe];

  const handleSelectFeatured = (offer: FeaturedEarnOffer) => {
    addToast({
      tone: 'info',
      title: `${offer.name} · ${offer.rateLabel}`,
      detail: `${offer.protocol} (${offer.termLabel}). Use Swap or Send to simulate funding.`,
    });
    openActionDrawer('swap');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F3F6FC] dark:bg-[#060A17] text-slate-900 dark:text-white relative overflow-x-clip pb-28">
      {/* Subtle Top Sapphire Gradient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden dark:block absolute inset-x-0 top-0 h-64"
        style={{
          background:
            'radial-gradient(300px 200px at 50% 0%, rgba(28, 72, 185, 0.24), transparent 72%)',
        }}
      />

      {/* Top Centered Segmented Header: My Earn | Discover */}
      <header className="relative z-10 px-4 pt-4 pb-2 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-slate-600 dark:text-[#98A6C7] hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors focus-ring shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-7" role="tablist" aria-label="Earnings sections">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'my_earn'}
            onClick={() => setSubTab('my_earn')}
            className={`relative pb-2.5 text-[15px] font-medium transition-colors whitespace-nowrap focus-ring ${
              subTab === 'my_earn'
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-[#5F6D8E] hover:text-slate-700 dark:hover:text-[#9BA8C7]'
            }`}
          >
            My Earn
            {subTab === 'my_earn' && (
              <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-slate-900 dark:bg-white" />
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'discover'}
            onClick={() => setSubTab('discover')}
            className={`relative pb-2.5 text-[15px] font-medium transition-colors whitespace-nowrap focus-ring ${
              subTab === 'discover'
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-[#5F6D8E] hover:text-slate-700 dark:hover:text-[#9BA8C7]'
            }`}
          >
            Discover
            {subTab === 'discover' && (
              <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-slate-900 dark:bg-white" />
            )}
          </button>
        </div>

        {/* Balance spacing on right to keep tabs perfectly centered */}
        <div className="w-10 shrink-0" aria-hidden="true" />
      </header>

      {subTab === 'my_earn' ? (
        <div className="relative z-10 flex-1">
          {/* Centered Balance & Monthly Delta */}
          <section className="px-5 pt-6 pb-3 text-center">
            <h1 className="font-display text-[36px] leading-none font-semibold tracking-[-0.025em] tabular-nums text-slate-900 dark:text-white">
              {formatFiat(totalEarnUsd, settings.currency)}
            </h1>
            <p className="mt-2 text-xs tabular-nums">
              <span className="font-medium text-emerald-600 dark:text-[#28C780]">
                +{formatFiat(currentSeries.monthlyGainUsd, settings.currency, true)} ·{' '}
                {currentSeries.monthlyGainPct.toFixed(1)}%
              </span>{' '}
              <span className="text-slate-500 dark:text-[#667391]">{currentSeries.caption}</span>
            </p>
            {selectedBarIdx !== null && currentSeries.bars[selectedBarIdx] && (
              <p className="mt-1 text-[11px] font-mono tabular-nums text-[#1A6BFF]">
                Period {currentSeries.bars[selectedBarIdx].label} ·{' '}
                {currentSeries.bars[selectedBarIdx].projected ? 'Projected ' : 'Realized '}
                {formatFiat(
                  (totalEarnUsd * currentSeries.bars[selectedBarIdx].pct) / 72,
                  settings.currency
                )}
              </p>
            )}
          </section>

          {/* Signature 10-Bar Electric Cobalt + Projected Hatched Bar Chart */}
          <section className="px-6 pt-3 pb-2">
            <svg
              viewBox="0 0 320 118"
              className="w-full h-[116px] overflow-visible"
              role="img"
              aria-label="Earnings growth and projected yield chart"
            >
              <defs>
                <linearGradient id="earn-cobalt-bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1B6DFF" />
                  <stop offset="100%" stopColor="#0E44C4" />
                </linearGradient>
                <pattern
                  id="earn-hatched-bar"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#536182" strokeWidth="2.2" />
                </pattern>
              </defs>

              {currentSeries.bars.map((bar, idx) => {
                const slotW = 320 / currentSeries.bars.length;
                const barW = 19;
                const x = idx * slotW + (slotW - barW) / 2;
                const maxH = 92;
                const h = Math.max(14, (bar.pct / 100) * maxH);
                const y = 108 - h;
                const isSelected = selectedBarIdx === idx;

                return (
                  <g
                    key={`bar-${idx}`}
                    onClick={() => setSelectedBarIdx((prev) => (prev === idx ? null : idx))}
                    className="cursor-pointer"
                  >
                    {/* Floating cap stroke matching the right mockup */}
                    <line
                      x1={x}
                      y1={y - 6}
                      x2={x + barW}
                      y2={y - 6}
                      stroke={bar.projected ? '#5A688A' : '#3C82FF'}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      opacity={isSelected ? 1 : 0.78}
                    />
                    {/* Main Vertical Bar */}
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx="2.5"
                      fill={bar.projected ? 'url(#earn-hatched-bar)' : 'url(#earn-cobalt-bar)'}
                      opacity={
                        selectedBarIdx === null || isSelected
                          ? bar.projected
                            ? 0.85
                            : 0.96
                          : 0.45
                      }
                    />
                  </g>
                );
              })}
            </svg>

            {/* Timeframe Selector Pills: W | M | 6M | Y */}
            <div className="mt-3 flex items-center justify-center gap-4">
              {EARN_TIMEFRAMES.map((tf) => {
                const active = timeframe === tf;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => {
                      setTimeframe(tf);
                      setSelectedBarIdx(null);
                    }}
                    className={`min-w-[44px] h-11 px-3.5 rounded-full text-xs font-medium transition-colors focus-ring ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-[#222F54] dark:text-white'
                        : 'text-slate-500 dark:text-[#667391] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Staked / Locked Positions List */}
          <section className="mt-4 px-5 divide-y divide-slate-200/80 dark:divide-white/[0.05]">
            {MOBILE_EARN_POSITIONS.map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => {
                  if (onSelectPosition) {
                    onSelectPosition(pos);
                  } else {
                    addToast({
                      tone: 'info',
                      title: `${pos.name} · ${pos.aprPct}% APR`,
                      detail: `${pos.protocol} (${pos.startDate} → ${pos.endDate})`,
                    });
                  }
                }}
                className="w-full min-h-[68px] py-3.5 flex items-center justify-between gap-3 text-left active:opacity-75 transition-opacity focus-ring rounded-xl"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MobileCoinBadge symbol={pos.symbol} size={38} locked={pos.locked} />
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-slate-900 dark:text-white truncate">
                      {pos.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-[#63708E] mt-0.5 tabular-nums truncate">
                      {pos.startDate} → {pos.endDate}
                    </p>
                  </div>
                </div>

                <div className="text-right tabular-nums shrink-0">
                  <p className="text-[15px] font-medium text-slate-900 dark:text-white">
                    {pos.amount.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 4,
                    })}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#63708E] mt-0.5">
                    {pos.aprPct}% APR
                  </p>
                </div>
              </button>
            ))}
          </section>

          {/* Featured Earnings Horizontal Carousel */}
          <section className="mt-6">
            <div className="px-5 flex items-center justify-between mb-3">
              <h2 className="font-display text-[17px] font-semibold text-slate-900 dark:text-white">
                Featured Earnings
              </h2>
              <button
                type="button"
                onClick={() => setSubTab('discover')}
                className="text-xs font-medium text-[#1A6BFF] inline-flex items-center gap-1 focus-ring rounded"
              >
                <span>See all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-stretch gap-3 overflow-x-auto px-5 pb-2 snap-x">
              {FEATURED_EARN_OFFERS.map((offer) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => handleSelectFeatured(offer)}
                  className="snap-start min-w-[186px] rounded-[20px] p-3.5 bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1F2E56]/80 flex items-center gap-3 text-left active:scale-[0.98] transition-transform shrink-0 focus-ring"
                >
                  <MobileCoinBadge symbol={offer.symbol} size={36} />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                      {offer.rateLabel}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-[#667391] mt-0.5 whitespace-nowrap">
                      {offer.termLabel}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <div className="px-5">
            <AppFooter variant="mobile" onOpenSettings={onOpenSettings} />
          </div>
        </div>
      ) : (
        /* DISCOVER TAB */
        <div className="relative z-10 px-5 pt-5 space-y-3">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Audited yield & treasury vaults
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#74819E]">
              Research-only APR benchmarks filtered for solvency and smart-contract risk.
            </p>
          </div>

          <div className="space-y-2.5">
            {FEATURED_EARN_OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="rounded-2xl p-4 bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1E2C52] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MobileCoinBadge symbol={offer.symbol} size={40} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {offer.name} · {offer.protocol}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-[#667391] mt-0.5">
                      {offer.termLabel} · {offer.riskTier}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectFeatured(offer)}
                  className="px-3.5 py-2 rounded-full bg-[#1A6BFF] hover:bg-[#2574FF] text-white text-xs font-semibold tabular-nums shrink-0 focus-ring"
                >
                  {offer.rateLabel}
                </button>
              </div>
            ))}
          </div>

          <AppFooter variant="mobile" onOpenSettings={onOpenSettings} />
        </div>
      )}
    </div>
  );
}
