import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  MoreVertical,
  Star,
} from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { useWallet } from '../../context/WalletContext';
import {
  formatFiat,
  formatFiatPrice,
  formatRelativeTime,
  formatTokenAmount,
  NETWORKS,
} from '../../data/initialWalletData';
import type { ChartTimeframe, MobileCoinItem } from '../../data/mobileMarketData';
import { MobileCoinBadge } from './MobileCoinBadge';

interface MobileCoinDetailViewProps {
  coin: MobileCoinItem;
  isWatchlisted: boolean;
  onToggleWatchlist: (coinId: string) => void;
  isAlertEnabled: boolean;
  onToggleAlert: (coinId: string) => void;
  onBack: () => void;
}

type DetailTab = 'overview' | 'savings' | 'transactions' | 'news';
const TIMEFRAMES: ChartTimeframe[] = ['1H', 'D', 'W', 'M', '6M', 'Y'];

export function MobileCoinDetailView({
  coin,
  isWatchlisted,
  onToggleWatchlist,
  isAlertEnabled,
  onToggleAlert,
  onBack,
}: MobileCoinDetailViewProps) {
  const { settings, transactions, openActionDrawer, openTransactionDetail, addToast } = useWallet();
  const { state: hubState } = useInvestorHub();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [timeframe, setTimeframe] = useState<ChartTimeframe>('D');
  const [chartMode, setChartMode] = useState<'area' | 'candles'>('area');
  const [statsExpanded, setStatsExpanded] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const series = coin.candlesByTimeframe[timeframe];
  const points = series.points;
  const volumes = series.volumes;

  const displayedPrice = scrubIndex !== null ? points[scrubIndex] : coin.priceUsd;
  const displayedDeltaPct =
    scrubIndex !== null
      ? Number((((points[scrubIndex] - points[0]) / Math.max(0.0001, points[0])) * 100).toFixed(2))
      : series.deltaPct;
  const isPositive = displayedDeltaPct >= 0;

  const availableFiatUsd = coin.balance * coin.priceUsd;

  const coinTransactions = useMemo(() => {
    const sym = coin.symbol.toUpperCase();
    return transactions.filter(
      (tx) =>
        tx.title.toUpperCase().includes(sym) ||
        tx.balanceDiffs.some((d) => d.symbol.toUpperCase().includes(sym))
    );
  }, [coin.symbol, transactions]);

  const investorHolding = useMemo(() => {
    const sym = coin.symbol === 'WBTC' ? 'BTC' : coin.symbol;
    return hubState.holdings.find((h) => h.symbol.toUpperCase() === sym.toUpperCase());
  }, [coin.symbol, hubState.holdings]);

  // Chart SVG geometry
  const W = 360;
  const H = 228;
  const padTop = 26;
  const padBottom = 30;
  const plotH = H - padTop - padBottom;

  const minVal = Math.min(...points);
  const maxVal = Math.max(...points);
  const range = Math.max(0.00001, maxVal - minVal);
  const openPrice = points[0];

  const coords = useMemo(
    () =>
      points.map((val, i) => {
        const x = (i / Math.max(1, points.length - 1)) * W;
        const y = padTop + (1 - (val - minVal) / range) * plotH;
        return { x, y, val };
      }),
    [minVal, plotH, points, range]
  );

  const minPointCoord = useMemo(() => {
    let best = coords[0];
    for (const pt of coords) {
      if (pt.val < best.val) best = pt;
    }
    return best;
  }, [coords]);

  const linePath = useMemo(
    () =>
      coords
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
        .join(' '),
    [coords]
  );

  // Find threshold X where price crosses above open price for the iconic white->emerald transition
  const greenSplitPct = useMemo(() => {
    let crossIdx = Math.floor(points.length * 0.36);
    for (let i = Math.floor(points.length * 0.2); i < points.length; i++) {
      if (points[i] >= openPrice) {
        crossIdx = i;
        break;
      }
    }
    return Math.round((crossIdx / Math.max(1, points.length - 1)) * 100);
  }, [openPrice, points]);

  const areaPath = `${linePath} L ${W} ${H - 6} L 0 ${H - 6} Z`;

  const handleChartPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(relX * (points.length - 1));
    setScrubIndex(idx);
  };

  const formatMainPrice = (val: number) => formatFiatPrice(val, settings.currency);

  const handleToggleAlert = () => {
    const next = !isAlertEnabled;
    onToggleAlert(coin.id);
    addToast({
      tone: 'info',
      title: next ? `${coin.symbol} price alert enabled` : `${coin.symbol} price alert muted`,
      detail: next ? `Tracking ±5% intraday move from ${formatMainPrice(coin.priceUsd)}` : undefined,
    });
  };

  const handleOpenTrade = (tab: 'swap' | 'send' | 'receive' = 'swap') => {
    setQuickMenuOpen(false);
    openActionDrawer(tab, coin.walletTokenId);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F3F6FC] dark:bg-[#060A17] text-slate-900 dark:text-white relative overflow-x-clip">
      {/* Top Modal-Style Sheet Surface */}
      <div className="flex-1 flex flex-col pt-2.5 pb-36">
        {/* Centered Grab Handle */}
        <div
          aria-hidden="true"
          className="w-8 h-[3.5px] rounded-full bg-slate-300 dark:bg-white/80 mx-auto mb-3"
        />

        {/* Header: Back + Coin Identity + Action Icons */}
        <header className="px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to overview"
              className="w-10 h-10 -ml-1.5 rounded-full flex items-center justify-center text-slate-600 dark:text-[#98A6C7] hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors shrink-0 focus-ring"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <MobileCoinBadge symbol={coin.symbol} size={36} />
            <div className="min-w-0">
              <h1 className="text-[16px] font-semibold leading-tight text-slate-900 dark:text-white truncate">
                {coin.name}
              </h1>
              <p className="text-xs text-slate-500 dark:text-[#667391] uppercase mt-0.5">
                {coin.symbol}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleAlert}
              aria-label="Toggle price alert"
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors focus-ring ${
                isAlertEnabled
                  ? 'text-[#1A6BFF]'
                  : 'text-slate-600 dark:text-[#98A6C7] hover:bg-slate-200/60 dark:hover:bg-white/[0.06]'
              }`}
            >
              <Bell className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => onToggleWatchlist(coin.id)}
              aria-label={isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 dark:text-[#98A6C7] hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors focus-ring"
            >
              <Star
                className={`w-[18px] h-[18px] ${
                  isWatchlisted ? 'text-amber-400 fill-amber-400' : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setQuickMenuOpen((prev) => !prev)}
              aria-label="More coin options"
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 dark:text-[#98A6C7] hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors focus-ring"
            >
              <MoreVertical className="w-[18px] h-[18px]" />
            </button>
          </div>
        </header>

        {/* Sub-Navigation Tabs: Overview | Savings | Transactions | News */}
        <div
          role="tablist"
          aria-label="Coin sections"
          className="mt-4 px-5 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center gap-6 overflow-x-auto"
        >
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'savings', label: 'Savings' },
              { id: 'transactions', label: 'Transactions' },
              { id: 'news', label: 'News' },
            ] as Array<{ id: DetailTab; label: string }>
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`relative pb-2.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors focus-ring ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-400 dark:text-[#5F6D8E] hover:text-slate-700 dark:hover:text-[#9BA8C7]'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-slate-900 dark:bg-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="flex-1 flex flex-col">
            {/* Price & Delta Row */}
            <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <p className="font-display text-[32px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-slate-900 dark:text-white">
                  {formatMainPrice(displayedPrice)}
                </p>
                <div className="flex flex-col leading-tight">
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      isPositive
                        ? 'text-emerald-600 dark:text-[#28C780]'
                        : 'text-rose-600 dark:text-[#FF5B5B]'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {displayedDeltaPct.toFixed(2)}%
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-[#667391] mt-0.5">
                    {scrubIndex !== null ? 'selected' : series.periodLabel}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStatsExpanded((prev) => !prev)}
                aria-label="Toggle market details"
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 dark:text-[#7E8BA8] hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors shrink-0 focus-ring"
              >
                {statsExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Expandable Quick Stats */}
            {statsExpanded && (
              <div className="mx-5 mb-2 p-3.5 rounded-2xl bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1E2C52] grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-slate-500 dark:text-[#667391]">Range High</p>
                  <p className="font-mono tabular-nums font-medium text-slate-900 dark:text-white mt-0.5">
                    {series.highLabel}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-[#667391]">Range Low</p>
                  <p className="font-mono tabular-nums font-medium text-slate-900 dark:text-white mt-0.5">
                    {series.lowLabel}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-[#667391]">Est. APR</p>
                  <p className="font-mono tabular-nums font-medium text-emerald-600 dark:text-[#28C780] mt-0.5">
                    {(coin.aprPct ?? 0).toFixed(2)}%
                  </p>
                </div>
              </div>
            )}

            {/* Interactive Chart Canvas */}
            <div className="relative mt-1 px-1 select-none">
              {/* Top Axis Timestamps + High Price Label */}
              <div className="px-4 flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400 dark:text-[#586585]">
                <span>{series.timeLabels[0]}</span>
                <span>{series.timeLabels[1]}</span>
                <span>{series.timeLabels[2]}</span>
                <span>{series.highLabel}</span>
              </div>

              {/* Chart Mode Switcher (Candlestick vs Line) — Top Left inside Chart */}
              <button
                type="button"
                onClick={() => setChartMode((m) => (m === 'area' ? 'candles' : 'area'))}
                aria-label={chartMode === 'area' ? 'Switch to candlestick chart' : 'Switch to line chart'}
                title={chartMode === 'area' ? 'Candlestick view' : 'Area line view'}
                className="absolute top-6 left-4 z-10 w-11 h-11 rounded-xl bg-white/85 dark:bg-[#0E1730]/90 border border-slate-200 dark:border-[#23325C] flex items-center justify-center text-slate-700 dark:text-[#C4D0EA] focus-ring"
              >
                <svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="5.5" y1="2.5" x2="5.5" y2="15.5" />
                  <rect x="3.5" y="5.5" width="4" height="6" rx="0.8" fill={chartMode === 'candles' ? 'currentColor' : 'none'} />
                  <line x1="12.5" y1="3.5" x2="12.5" y2="14.5" />
                  <rect x="10.5" y="6.5" width="4" height="4.5" rx="0.8" fill={chartMode === 'candles' ? 'currentColor' : 'none'} />
                </svg>
              </button>

              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-[238px] touch-none cursor-crosshair"
                onPointerDown={(e) => handleChartPointer(e.clientX)}
                onPointerMove={(e) => {
                  if (e.buttons > 0 || e.pointerType === 'mouse') {
                    handleChartPointer(e.clientX);
                  }
                }}
                onPointerLeave={() => setScrubIndex(null)}
                onPointerUp={() => setScrubIndex(null)}
                role="img"
                aria-label={`${coin.name} ${timeframe} price chart`}
              >
                <defs>
                  <linearGradient id={`line-grad-${coin.id}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#9DAAC8" />
                    <stop offset={`${Math.max(5, greenSplitPct - 4)}%`} stopColor="#CBD5EC" />
                    <stop offset={`${Math.min(95, greenSplitPct + 2)}%`} stopColor={isPositive ? '#24C889' : '#EF4444'} />
                    <stop offset="100%" stopColor={isPositive ? '#28D392' : '#EF4444'} />
                  </linearGradient>
                  <linearGradient id={`area-grad-${coin.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isPositive ? '#24C889' : '#EF4444'}
                      stopOpacity="0.22"
                    />
                    <stop
                      offset="68%"
                      stopColor="#17387A"
                      stopOpacity="0.14"
                    />
                    <stop offset="100%" stopColor="#060A17" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Faint Dashed Gridlines */}
                {[0.2, 0.45, 0.7, 0.92].map((ratio) => (
                  <line
                    key={`h-${ratio}`}
                    x1="0"
                    y1={padTop + plotH * ratio}
                    x2={W}
                    y2={padTop + plotH * ratio}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-[#1A2648]"
                    strokeDasharray="3 4"
                    strokeWidth="1"
                  />
                ))}
                {[0.18, 0.48, 0.76].map((ratio) => (
                  <line
                    key={`v-${ratio}`}
                    x1={W * ratio}
                    y1={padTop - 8}
                    x2={W * ratio}
                    y2={H - 8}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-[#1A2648]"
                    strokeDasharray="3 4"
                    strokeWidth="1"
                  />
                ))}

                {/* Subtle Bottom Volume Histogram Bars */}
                {volumes.map((v, idx) => {
                  const barW = W / volumes.length;
                  const barH = v * 28;
                  return (
                    <rect
                      key={`vol-${idx}`}
                      x={idx * barW + 1}
                      y={H - 6 - barH}
                      width={Math.max(1.5, barW - 2)}
                      height={barH}
                      rx="1"
                      fill="#1E3A7A"
                      opacity="0.32"
                    />
                  );
                })}

                {chartMode === 'area' ? (
                  <>
                    <path d={areaPath} fill={`url(#area-grad-${coin.id})`} />
                    <path
                      d={linePath}
                      fill="none"
                      stroke={`url(#line-grad-${coin.id})`}
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                ) : (
                  coords
                    .filter((_, idx) => idx % 2 === 0 && idx < coords.length - 1)
                    .map((pt, cIdx) => {
                      const nextPt = coords[Math.min(coords.length - 1, cIdx * 2 + 2)];
                      const up = nextPt.val >= pt.val;
                      const yTop = Math.min(pt.y, nextPt.y);
                      const bodyH = Math.max(3, Math.abs(nextPt.y - pt.y));
                      return (
                        <g key={`c-${cIdx}`}>
                          <line
                            x1={pt.x}
                            y1={Math.max(padTop, yTop - 6)}
                            x2={pt.x}
                            y2={Math.min(H - 12, yTop + bodyH + 6)}
                            stroke={up ? '#24C889' : '#EF4444'}
                            strokeWidth="1.1"
                          />
                          <rect
                            x={pt.x - 3}
                            y={yTop}
                            width={6}
                            height={bodyH}
                            rx="1"
                            fill={up ? '#24C889' : '#EF4444'}
                          />
                        </g>
                      );
                    })
                )}

                {/* Trough Low Label positioned right under minimum point */}
                {minPointCoord && (
                  <text
                    x={Math.min(W - 54, Math.max(34, minPointCoord.x))}
                    y={Math.min(H - 12, minPointCoord.y + 15)}
                    textAnchor="middle"
                    fill="#73809E"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {series.lowLabel}
                  </text>
                )}

                {/* Interactive Scrubbing Crosshair */}
                {scrubIndex !== null && coords[scrubIndex] && (
                  <g>
                    <line
                      x1={coords[scrubIndex].x}
                      y1={padTop - 8}
                      x2={coords[scrubIndex].x}
                      y2={H - 6}
                      stroke="#1A6BFF"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                    />
                    <circle
                      cx={coords[scrubIndex].x}
                      cy={coords[scrubIndex].y}
                      r="4.5"
                      fill={isPositive ? '#24C889' : '#EF4444'}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  </g>
                )}
              </svg>
            </div>

            {/* Timeframe Selector Pills: 1H | D | W | M | 6M | Y */}
            <div className="px-5 pt-2 pb-4 flex items-center justify-between gap-1">
              {TIMEFRAMES.map((tf) => {
                const active = timeframe === tf;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => {
                      setTimeframe(tf);
                      setScrubIndex(null);
                    }}
                    className={`min-w-[44px] h-10 px-3 rounded-full text-xs font-medium transition-colors focus-ring ${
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
          </div>
        )}

        {/* SAVINGS / THESIS TAB */}
        {activeTab === 'savings' && (
          <div className="px-5 pt-5 space-y-4">
            <div className="rounded-2xl p-4 bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1E2C52] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-[#74819E]">Estimated Yield</span>
                <span className="text-sm font-mono font-semibold text-emerald-600 dark:text-[#28C780]">
                  {(coin.aprPct ?? 0).toFixed(2)}% APR
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-[#98A6C7] leading-relaxed">
                {coin.thesisSummary ||
                  `Track custody security and staking risk before allocating ${coin.symbol} into yield vaults.`}
              </p>
            </div>

            {investorHolding && (
              <div className="rounded-2xl p-4 bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1E2C52] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    Investor Hub Thesis ({investorHolding.custodyNote})
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[#1A6BFF]">
                    £{investorHolding.gbpAmount.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-[#9AA8C7] leading-relaxed">
                  {investorHolding.thesis}
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                  <p className="text-[11px] font-medium text-rose-600 dark:text-[#FF7A7A]">
                    Invalidation Trigger
                  </p>
                  <p className="text-xs text-slate-600 dark:text-[#8E9BB8] mt-0.5 leading-relaxed">
                    {investorHolding.invalidationTrigger}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TRANSACTIONS TAB */}
        {activeTab === 'transactions' && (
          <div className="px-5 pt-4 divide-y divide-slate-200/80 dark:divide-white/[0.05]">
            {coinTransactions.length === 0 ? (
              <div className="py-10 text-center space-y-1.5">
                <p className="text-sm font-medium text-slate-700 dark:text-[#CBD5EC]">
                  No {coin.symbol} activity yet
                </p>
                <p className="text-xs text-slate-500 dark:text-[#667391]">
                  Simulated transfers and swaps involving {coin.symbol} will appear here.
                </p>
              </div>
            ) : (
              coinTransactions.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => openTransactionDetail(tx)}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left active:opacity-75 focus-ring"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {tx.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-[#667391] mt-0.5">
                      {NETWORKS[tx.network].shortName} · {formatRelativeTime(tx.timestamp)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      tx.status === 'blocked'
                        ? 'text-rose-600 dark:text-[#FF5B5B]'
                        : 'text-emerald-600 dark:text-[#28C780]'
                    }`}
                  >
                    {tx.status === 'blocked' ? 'Blocked' : 'Confirmed'}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {/* NEWS / DAILY BRIEF TAB */}
        {activeTab === 'news' && (
          <div className="px-5 pt-4 space-y-3">
            {hubState.briefs.slice(0, 2).map((brief) => (
              <article
                key={brief.id}
                className="rounded-2xl p-4 bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1E2C52] space-y-2"
              >
                <p className="text-[11px] font-mono text-[#1A6BFF]">
                  {brief.date} · {brief.source}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                  {brief.headline}
                </h3>
                <p className="text-xs text-slate-600 dark:text-[#98A6C7] leading-relaxed">
                  {brief.sections.macroLiquidity}
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                  <p className="text-[11px] font-medium text-rose-600 dark:text-[#FF7A7A]">
                    Bear Case Check · {brief.bearCase.biasesFlagged.join(', ')}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-[#8E9BB8] mt-0.5 leading-relaxed">
                    {brief.bearCase.bearCaseSummary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action Popover for (...) button */}
      {quickMenuOpen && (
        <div className="fixed bottom-28 right-5 z-40 w-48 rounded-2xl bg-white dark:bg-[#131E3E] border border-slate-200 dark:border-[#243666] shadow-2xl p-1.5 space-y-1">
          <button
            type="button"
            onClick={() => handleOpenTrade('send')}
            className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          >
            Send {coin.symbol}
          </button>
          <button
            type="button"
            onClick={() => handleOpenTrade('receive')}
            className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          >
            Receive {coin.symbol}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('savings');
              setQuickMenuOpen(false);
            }}
            className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          >
            Inspect Thesis & Yield
          </button>
        </div>
      )}

      {/* Bottom Sticky Available Balance + Electric Cobalt TRADE CTA (compact <=15% height) */}
      <footer className="fixed bottom-0 inset-x-0 z-30 px-5 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#F3F6FC] via-[#F3F6FC]/95 to-transparent dark:from-[#060A17] dark:via-[#060A17]/95 dark:to-transparent">
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-xs text-slate-500 dark:text-[#667391]">Available</span>
            <span className="text-sm font-medium tabular-nums text-slate-900 dark:text-white truncate">
              {formatTokenAmount(coin.balance, 6)} {coin.symbol}
            </span>
          </div>
          <p className="text-sm font-medium tabular-nums text-slate-900 dark:text-white shrink-0">
            {formatFiat(availableFiatUsd, settings.currency)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleOpenTrade('swap')}
            className="flex-1 h-11 rounded-full bg-gradient-to-r from-[#1D6EFF] to-[#0D52E5] hover:from-[#2B78FF] hover:to-[#135CEB] text-white text-xs font-semibold tracking-[0.08em] uppercase flex items-center justify-center gap-2 shadow-[0_10px_26px_-6px_rgba(24,104,255,0.6)] active:scale-[0.98] transition-transform focus-ring"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Trade</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickMenuOpen((prev) => !prev)}
            aria-label="More trade actions"
            className="w-11 h-11 rounded-full bg-white dark:bg-[#141E3C] border border-slate-200 dark:border-[#243461] flex items-center justify-center text-slate-700 dark:text-white shrink-0 active:scale-[0.96] transition-transform focus-ring"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </footer>
    </div>
  );
}
