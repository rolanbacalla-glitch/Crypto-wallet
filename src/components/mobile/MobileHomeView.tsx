import React, { useMemo, useState } from 'react';
import { Bell, BookOpen, ChevronRight, Search, User, X } from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { useWallet } from '../../context/WalletContext';
import { formatGbp } from '../../data/initialInvestorHubData';
import { formatFiat, formatFiatPrice } from '../../data/initialWalletData';
import {
  MOBILE_EARN_POSITIONS,
  type MobileCoinItem,
  type WatchlistSort,
} from '../../data/mobileMarketData';
import { AppFooter } from '../AppFooter';
import { MobileCoinBadge } from './MobileCoinBadge';

interface MobileHomeViewProps {
  coins: MobileCoinItem[];
  watchlistIds: string[];
  earningsTotalUsd: number;
  onSelectCoin: (coin: MobileCoinItem) => void;
  onOpenEarnings: () => void;
  onOpenWalletsList: () => void;
  onOpenInvestorBriefs: () => void;
  onOpenProfileMenu: () => void;
  onOpenNotifications: () => void;
  onOpenSettings?: () => void;
}

function MiniSparkline({ points, positive }: { points: number[]; positive: boolean }) {
  const width = 64;
  const height = 26;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(0.00001, max - min);

  const d = points
    .map((val, idx) => {
      const x = (idx / Math.max(1, points.length - 1)) * width;
      const y = height - 3 - ((val - min) / range) * (height - 6);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path
        d={d}
        fill="none"
        stroke={positive ? '#9CA9C8' : '#7E8AA8'}
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-90"
      />
    </svg>
  );
}

const SORT_OPTIONS: Array<{ id: WatchlistSort; label: string }> = [
  { id: 'date_added', label: 'Date Added' },
  { id: 'value', label: 'Value' },
  { id: 'price_change', label: 'Price Change' },
  { id: 'popular', label: 'Popular' },
];

export function MobileHomeView({
  coins,
  watchlistIds,
  earningsTotalUsd,
  onSelectCoin,
  onOpenEarnings,
  onOpenWalletsList,
  onOpenInvestorBriefs,
  onOpenProfileMenu,
  onOpenNotifications,
  onOpenSettings,
}: MobileHomeViewProps) {
  const { totalPortfolioUsd, change24hUsd, change24hPct, settings, atRiskApprovalsCount } = useWallet();
  const { state: hubState, activeAlerts, totalCapitalGbp } = useInvestorHub();

  const [listTab, setListTab] = useState<'watchlist' | 'all'>('watchlist');
  const [sortBy, setSortBy] = useState<WatchlistSort>('date_added');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fullNameParts = hubState.account.name.trim().split(' ');
  const firstName = fullNameParts[0] || 'Rolan';
  const lastName = fullNameParts.slice(1).join(' ') || 'Bacalla';

  const hasAlerts = activeAlerts.length > 0 || atRiskApprovalsCount > 0;

  const earnMetrics = useMemo(() => {
    const monthlyUsd = MOBILE_EARN_POSITIONS.reduce(
      (sum, pos) => sum + (pos.valueUsd * (pos.aprPct / 100)) / 12,
      0
    );
    const totalVal = MOBILE_EARN_POSITIONS.reduce((sum, pos) => sum + pos.valueUsd, 0);
    const weightedAprPct =
      totalVal > 0
        ? MOBILE_EARN_POSITIONS.reduce((sum, pos) => sum + pos.valueUsd * pos.aprPct, 0) / totalVal
        : 0;
    return { monthlyUsd, weightedAprPct };
  }, []);

  const filteredCoins = useMemo(() => {
    const base =
      listTab === 'watchlist'
        ? coins.filter((c) => watchlistIds.includes(c.id))
        : coins;

    const searched = searchQuery.trim()
      ? base.filter(
          (c) =>
            c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
            c.symbol.toLowerCase().includes(searchQuery.trim().toLowerCase())
        )
      : base;

    return [...searched].sort((a, b) => {
      if (sortBy === 'value') return b.balance * b.priceUsd - a.balance * a.priceUsd;
      if (sortBy === 'price_change') return b.change24hPct - a.change24hPct;
      if (sortBy === 'popular') return a.popularityRank - b.popularityRank;
      return a.dateAddedIndex - b.dateAddedIndex;
    });
  }, [coins, listTab, searchQuery, sortBy, watchlistIds]);

  const formatRowPrice = (price: number) => formatFiatPrice(price, settings.currency);

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#F3F6FC] dark:bg-[#060A17] text-slate-900 dark:text-white relative overflow-x-clip">
      {/* Subtle Top Indigo Ambient Glow (Dark Theme) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden dark:block absolute inset-x-0 top-0 h-72"
        style={{
          background:
            'radial-gradient(320px 220px at 80% 10%, rgba(28, 72, 185, 0.22), transparent 72%), radial-gradient(260px 180px at 15% 5%, rgba(21, 50, 130, 0.16), transparent 70%)',
        }}
      />

      {/* Top Profile & Notifications Row */}
      <header className="relative z-10 px-5 pt-4 pb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenProfileMenu}
          className="min-h-[44px] flex items-center gap-2.5 text-left focus-ring rounded-full pr-2"
        >
          <span className="w-8 h-8 rounded-full bg-[#1956E8]/15 dark:bg-[#11265C] border border-[#1956E8]/25 dark:border-[#1E3F91] flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-[#1A6BFF] fill-[#1A6BFF]/80" />
          </span>
          <span className="text-[15px] leading-none tracking-tight whitespace-nowrap">
            <span className="font-semibold text-slate-900 dark:text-white">{firstName}</span>{' '}
            <span className="font-normal text-slate-500 dark:text-[#8E9BB8]">{lastName}</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notifications and alerts"
          className="relative w-11 h-11 rounded-full flex items-center justify-center text-slate-700 dark:text-[#D5DEF0] hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors focus-ring"
        >
          <Bell className="w-[20px] h-[20px] stroke-[1.75]" />
          {hasAlerts && (
            <span
              aria-hidden="true"
              className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#EF4444] ring-2 ring-[#F3F6FC] dark:ring-[#060A17]"
            />
          )}
        </button>
      </header>

      {/* Hero Total Balance Block */}
      <section className="relative z-10 px-5 pt-2 pb-5">
        <p className="text-xs font-medium text-slate-500 dark:text-[#74819E]">Total Balance</p>
        <div className="mt-1.5 flex items-center gap-3 flex-wrap">
          <h1 className="font-display text-[34px] leading-[1.08] font-semibold tracking-[-0.025em] tabular-nums text-slate-900 dark:text-white">
            {formatFiat(totalPortfolioUsd, settings.currency)}
          </h1>
          <div className="flex flex-col leading-tight">
            <span
              className={`text-[11px] font-medium tabular-nums ${
                change24hPct >= 0
                  ? 'text-emerald-600 dark:text-[#28C780]'
                  : 'text-rose-600 dark:text-[#FF5B5B]'
              }`}
            >
              {change24hUsd >= 0 ? '+' : ''}
              {formatFiat(change24hUsd, settings.currency, true)} ·{' '}
              {Math.abs(change24hPct).toFixed(1)}%
            </span>
            <span className="text-[11px] text-slate-500 dark:text-[#667391] mt-0.5">past 24h</span>
          </div>
        </div>

        {/* Dual Bento Cards: Wallets & Earnings */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          {/* Wallets Card */}
          <button
            type="button"
            onClick={onOpenWalletsList}
            className="text-left rounded-[20px] p-4 bg-white dark:bg-[#101933]/95 border border-slate-200/80 dark:border-[#1E2C52]/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_24px_-12px_rgba(0,0,0,0.6)] active:scale-[0.98] transition-transform focus-ring"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-medium text-slate-900 dark:text-white">
                Wallets
              </span>
              <div className="flex items-center -space-x-1.5 shrink-0">
                <span className="ring-2 ring-white dark:ring-[#101933] rounded-full">
                  <MobileCoinBadge symbol="ETH" size={19} />
                </span>
                <span className="ring-2 ring-white dark:ring-[#101933] rounded-full">
                  <MobileCoinBadge symbol="TRX" size={19} />
                </span>
                <span className="ring-2 ring-white dark:ring-[#101933] rounded-full">
                  <MobileCoinBadge symbol="BTC" size={19} />
                </span>
              </div>
            </div>

            <p className="mt-4 text-[17px] font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white truncate">
              {formatFiat(totalPortfolioUsd, settings.currency)}
            </p>
            <p
              className={`mt-1 text-[11px] font-medium tabular-nums truncate ${
                change24hPct >= 0
                  ? 'text-emerald-600 dark:text-[#28C780]'
                  : 'text-rose-600 dark:text-[#FF5B5B]'
              }`}
            >
              {change24hUsd >= 0 ? '+' : ''}
              {formatFiat(change24hUsd, settings.currency, true)} ·{' '}
              {Math.abs(change24hPct).toFixed(1)}%
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#63708E] mt-0.5">past 24h</p>
          </button>

          {/* Earnings Card */}
          <button
            type="button"
            onClick={onOpenEarnings}
            className="text-left rounded-[20px] p-4 bg-white dark:bg-[#101933]/95 border border-slate-200/80 dark:border-[#1E2C52]/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_24px_-12px_rgba(0,0,0,0.6)] active:scale-[0.98] transition-transform focus-ring"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-medium text-slate-900 dark:text-white">
                Earnings
              </span>
              <div className="flex items-center -space-x-1.5 shrink-0">
                <span className="ring-2 ring-white dark:ring-[#101933] rounded-full">
                  <MobileCoinBadge symbol="USDT" size={19} />
                </span>
                <span className="ring-2 ring-white dark:ring-[#101933] rounded-full">
                  <MobileCoinBadge symbol="ETH" size={19} />
                </span>
              </div>
            </div>

            <p className="mt-4 text-[17px] font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white truncate">
              {formatFiat(earningsTotalUsd, settings.currency)}
            </p>
            <p className="mt-1 text-[11px] font-medium tabular-nums text-emerald-600 dark:text-[#28C780] truncate">
              +{formatFiat(earnMetrics.monthlyUsd, settings.currency, true)} ·{' '}
              {earnMetrics.weightedAprPct.toFixed(1)}% APR
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#63708E] mt-0.5">est. / mo · sim</p>
          </button>
        </div>

        {/* Compact Investor Hub Brief & Thesis Health Card */}
        <button
          type="button"
          onClick={onOpenInvestorBriefs}
          className="mt-3 w-full text-left rounded-[18px] px-4 py-3 bg-white dark:bg-[#101933]/95 border border-slate-200/80 dark:border-[#1E2C52]/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_24px_-12px_rgba(0,0,0,0.55)] flex items-center justify-between gap-3 active:scale-[0.99] transition-transform focus-ring"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#3B82F6]/12 dark:bg-[#1A6BFF]/18 text-[#1A6BFF] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-medium">
                <span className="text-[#1A6BFF]">Today&apos;s Brief</span>
                <span className="text-slate-400 dark:text-[#5C698A]" aria-hidden="true">·</span>
                <span
                  className={
                    activeAlerts.length > 0
                      ? 'text-amber-700 dark:text-[#FFB547]'
                      : 'text-emerald-700 dark:text-[#28C780]'
                  }
                >
                  {activeAlerts.length > 0
                    ? `${activeAlerts.length} thesis alert${activeAlerts.length > 1 ? 's' : ''}`
                    : 'Thesis on target'}
                </span>
              </div>
              <p className="text-[13px] font-medium text-slate-900 dark:text-white truncate mt-0.5">
                {hubState.briefs[0]?.headline || 'Open Daily Briefs & Thesis Board'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-[#667391] mt-0.5 tabular-nums truncate">
                {formatGbp(totalCapitalGbp)} plan ·{' '}
                {hubState.signals.filter((s) => s.checkedToday).length}/{hubState.signals.length} signals checked
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 dark:text-[#5B698C] shrink-0" />
        </button>
      </section>

      {/* Elevated Sheet Container: Watchlist / All Coins */}
      <section className="relative z-10 flex-1 rounded-t-[28px] bg-white dark:bg-[#0D152C] border-t border-slate-200/90 dark:border-[#1E2D55]/70 px-5 pt-3 pb-28 shadow-[0_-10px_32px_rgba(2,6,20,0.08)] dark:shadow-[0_-16px_38px_rgba(2,5,16,0.65)]">
        {/* Grab Handle Pill */}
        <div
          aria-hidden="true"
          className="w-8 h-[3.5px] rounded-full bg-slate-300 dark:bg-white/80 mx-auto mb-4"
        />

        {/* Watchlist / All Coins Tab Bar + Search Icon */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-6" role="tablist" aria-label="Coin list tabs">
            <button
              type="button"
              role="tab"
              aria-selected={listTab === 'watchlist'}
              onClick={() => setListTab('watchlist')}
              className={`relative pb-2 text-[15px] font-medium transition-colors whitespace-nowrap focus-ring ${
                listTab === 'watchlist'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-400 dark:text-[#5F6D8E] hover:text-slate-700 dark:hover:text-[#9AA7C7]'
              }`}
            >
              Watchlist
              {listTab === 'watchlist' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-slate-900 dark:bg-white" />
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={listTab === 'all'}
              onClick={() => setListTab('all')}
              className={`relative pb-2 text-[15px] font-medium transition-colors whitespace-nowrap focus-ring ${
                listTab === 'all'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-400 dark:text-[#5F6D8E] hover:text-slate-700 dark:hover:text-[#9AA7C7]'
              }`}
            >
              All Coins
              {listTab === 'all' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-slate-900 dark:bg-white" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchOpen((prev) => !prev);
              if (searchOpen) setSearchQuery('');
            }}
            aria-label={searchOpen ? 'Close coin search' : 'Search coins'}
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-slate-600 dark:text-[#A3B0CE] hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors focus-ring"
          >
            {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-[18px] h-[18px]" />}
          </button>
        </div>

        {/* Expandable Inline Search Bar */}
        {searchOpen && (
          <div className="mt-2.5 mb-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Bitcoin, Ethereum, TRX…"
              autoFocus
              className="w-full h-10 px-3.5 rounded-xl bg-slate-100 dark:bg-[#141E3B] border border-slate-200 dark:border-[#243461] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#5F6D8E] focus:outline-none focus:border-[#1A6BFF]"
            />
          </div>
        )}

        {/* Horizontal Sort Filter Row */}
        <div
          role="group"
          aria-label="Sort coins"
          className="mt-3.5 flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-ring ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-[#222F54] dark:text-white'
                    : 'text-slate-500 dark:text-[#657396] hover:text-slate-800 dark:hover:text-[#A8B5D3]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Coin Watchlist Rows */}
        <div className="mt-2 divide-y divide-slate-100 dark:divide-white/[0.045]">
          {filteredCoins.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-slate-500 dark:text-[#7E8BA8]">
                No coins match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setListTab('all');
                  setSearchQuery('');
                }}
                className="text-xs font-medium text-[#1A6BFF]"
              >
                Browse All Coins
              </button>
            </div>
          ) : (
            filteredCoins.map((coin) => {
              const positive = coin.change24hPct >= 0;
              return (
                <button
                  key={coin.id}
                  type="button"
                  onClick={() => onSelectCoin(coin)}
                  className="w-full min-h-[66px] py-3 flex items-center justify-between gap-3 text-left active:opacity-75 transition-opacity focus-ring rounded-xl"
                >
                  {/* Coin Avatar + Name/Symbol */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <MobileCoinBadge symbol={coin.symbol} size={38} />
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium text-slate-900 dark:text-white truncate leading-snug">
                        {coin.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-[#63708E] mt-0.5 uppercase tracking-wide">
                        {coin.symbol}
                      </p>
                    </div>
                  </div>

                  {/* Center Sparkline */}
                  <div className="px-1">
                    <MiniSparkline points={coin.sparkline} positive={positive} />
                  </div>

                  {/* Right Price + 24h % */}
                  <div className="text-right tabular-nums shrink-0 min-w-[82px]">
                    <p className="text-[15px] font-medium text-slate-900 dark:text-white leading-snug">
                      {formatRowPrice(coin.priceUsd)}
                    </p>
                    <p
                      className={`text-xs font-medium mt-0.5 ${
                        positive
                          ? 'text-emerald-600 dark:text-[#28C780]'
                          : 'text-rose-600 dark:text-[#FF5B5B]'
                      }`}
                    >
                      {positive ? '+' : ''}
                      {coin.change24hPct.toFixed(2)}%
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <AppFooter variant="mobile" onOpenSettings={onOpenSettings} />
      </section>
    </div>
  );
}
