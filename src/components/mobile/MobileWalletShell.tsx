import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  ClipboardCheck,
  FileJson,
  FileText,
  Home,
  LayoutGrid,
  Lock,
  LogIn,
  LogOut,
  Moon,
  PieChart,
  Plus,
  Radar,
  Settings,
  ShieldCheck,
  Sun,
  Terminal,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { useWallet } from '../../context/WalletContext';
import { formatGbp } from '../../data/initialInvestorHubData';
import { formatFiat } from '../../data/initialWalletData';
import {
  buildMobileCoins,
  MOBILE_EARN_POSITIONS,
  type MobileCoinItem,
} from '../../data/mobileMarketData';
import { APPLE_REDUCED_CROSSFADE, APPLE_SPRING_NAV_PUSH } from '../../motion/appleMotion';
import { ActivityView } from '../ActivityView';
import { AppFooter } from '../AppFooter';
import { ApprovalsView } from '../ApprovalsView';
import { AssetsView } from '../AssetsView';
import { SettingsView } from '../SettingsView';
import { SlideOverSheet } from '../SlideOverSheet';
import { AuditLogView } from '../investor/AuditLogView';
import { DailyBriefsView } from '../investor/DailyBriefsView';
import { PortfolioThesisView } from '../investor/PortfolioThesisView';
import { WatchlistMandateView } from '../investor/WatchlistMandateView';
import { MobileCoinDetailView } from './MobileCoinDetailView';
import { MobileEarningsView } from './MobileEarningsView';
import { MobileHomeView } from './MobileHomeView';

type MobileScreen = 'home' | 'earnings' | 'apps';
type HubModuleId =
  | null
  | 'portfolio'
  | 'briefs'
  | 'audit'
  | 'watchlist'
  | 'assets'
  | 'activity'
  | 'approvals'
  | 'settings';

const MODULE_TITLES: Record<Exclude<HubModuleId, null>, string> = {
  portfolio: 'Portfolio & Thesis (£10k)',
  briefs: 'Daily Briefs Feed',
  audit: '20-Point Audit & Bias Log',
  watchlist: 'Signals & Role Mandate',
  assets: 'Multi-Chain Vault Assets',
  activity: 'Transaction Ledger',
  approvals: 'Token Approvals',
  settings: 'Vault Settings',
};

export function MobileWalletShell() {
  const { user, isSigningIn, signInWithGoogle, signOutUser, authError } = useAuth();
  const {
    assets,
    livePrices,
    marketMeta,
    refreshMarketPrices,
    activeTab,
    setActiveTab,
    openActionDrawer,
    atRiskApprovalsCount,
    lockVault,
    settings,
    totalPortfolioUsd,
  } = useWallet();
  const {
    workspace,
    setWorkspace,
    investorTab,
    setInvestorTab,
    theme,
    toggleTheme,
    state: hubState,
    totalCapitalGbp,
    activeAlerts,
    setAddBriefModalOpen,
    setMandateDrawerOpen,
    toggleSignedIn,
    exportJsonBackup,
    exportMarkdownBackup,
    cloudStatus,
    cloudWatchlistIds,
    cloudAlertCoinIds,
    syncMobileWatchlist,
    syncMobileAlerts,
  } = useInvestorHub();

  const prefersReducedMotion = useReducedMotion();

  const coins = useMemo(() => buildMobileCoins(assets, livePrices), [assets, livePrices]);
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('nest_mobile_watchlist_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((id): id is string => typeof id === 'string');
      }
    } catch {
      // ignore storage errors
    }
    return coins.filter((c) => c.watchlisted).map((c) => c.id);
  });

  const [alertCoinIds, setAlertCoinIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('nest_mobile_alerts_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((id): id is string => typeof id === 'string');
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('nest_mobile_watchlist_v1', JSON.stringify(watchlistIds));
    } catch {
      // ignore storage errors
    }
  }, [watchlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem('nest_mobile_alerts_v1', JSON.stringify(alertCoinIds));
    } catch {
      // ignore storage errors
    }
  }, [alertCoinIds]);

  const [screen, setScreen] = useState<MobileScreen>('home');
  const [selectedCoinId, setSelectedCoinId] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState<HubModuleId>(null);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);
  const [alertsSheetOpen, setAlertsSheetOpen] = useState(false);

  const selectedCoin = useMemo(
    () => (selectedCoinId ? coins.find((c) => c.id === selectedCoinId) || null : null),
    [coins, selectedCoinId]
  );

  const earningsTotalUsd = useMemo(
    () => MOBILE_EARN_POSITIONS.reduce((sum, p) => sum + p.valueUsd, 0),
    []
  );

  useEffect(() => {
    if (cloudWatchlistIds) setWatchlistIds(cloudWatchlistIds);
  }, [cloudWatchlistIds]);

  useEffect(() => {
    if (cloudAlertCoinIds) setAlertCoinIds(cloudAlertCoinIds);
  }, [cloudAlertCoinIds]);

  const handleToggleWatchlist = (coinId: string) => {
    setWatchlistIds((prev) => {
      const next = prev.includes(coinId) ? prev.filter((id) => id !== coinId) : [...prev, coinId];
      syncMobileWatchlist(next);
      return next;
    });
  };

  const handleToggleCoinAlert = (coinId: string) => {
    setAlertCoinIds((prev) => {
      const next = prev.includes(coinId) ? prev.filter((id) => id !== coinId) : [...prev, coinId];
      syncMobileAlerts(next);
      return next;
    });
  };

  const handleSelectCoin = (coin: MobileCoinItem) => {
    setSelectedCoinId(coin.id);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Preserve active workspace/tab when resizing across the 1024px mobile/desktop breakpoint
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) return; // Switching to desktop: context already reflects mobile selections
      setSelectedCoinId(null);
      setProfileSheetOpen(false);
      setAlertsSheetOpen(false);
      if (workspace === 'investor') {
        setScreen('apps');
        setActiveModule(investorTab);
      } else if (activeTab === 'overview') {
        setScreen('home');
        setActiveModule(null);
      } else {
        setScreen('apps');
        setActiveModule(activeTab);
      }
    };
    mql.addEventListener('change', handleBreakpointChange);
    return () => mql.removeEventListener('change', handleBreakpointChange);
  }, [activeTab, investorTab, workspace]);

  const handleOpenScreen = (next: MobileScreen) => {
    setSelectedCoinId(null);
    setActiveModule(null);
    setScreen(next);
    if (next === 'home' || next === 'earnings') {
      setWorkspace('vault');
      setActiveTab('overview');
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenModule = (mod: Exclude<HubModuleId, null>) => {
    setSelectedCoinId(null);
    setScreen('apps');
    setActiveModule(mod);
    if (mod === 'portfolio' || mod === 'briefs' || mod === 'audit' || mod === 'watchlist') {
      setWorkspace('investor');
      setInvestorTab(mod);
    } else {
      setWorkspace('vault');
      setActiveTab(mod);
    }
    setProfileSheetOpen(false);
    setAlertsSheetOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const showFloatingNav = !selectedCoin;

  return (
    <div className="lg:hidden min-h-[100dvh] bg-[#F3F6FC] dark:bg-[#060A17] text-slate-900 dark:text-white relative">
      {/* Screen Transition Container */}
      {selectedCoin ? (
        <motion.div
          key={`coin-${selectedCoin.id}`}
          initial={prefersReducedMotion ? { opacity: 0 } : { y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={prefersReducedMotion ? APPLE_REDUCED_CROSSFADE : APPLE_SPRING_NAV_PUSH}
        >
          <MobileCoinDetailView
            coin={selectedCoin}
            isWatchlisted={watchlistIds.includes(selectedCoin.id)}
            onToggleWatchlist={handleToggleWatchlist}
            isAlertEnabled={alertCoinIds.includes(selectedCoin.id)}
            onToggleAlert={handleToggleCoinAlert}
            onBack={() => setSelectedCoinId(null)}
          />
        </motion.div>
      ) : screen === 'earnings' ? (
        <motion.div
          key="screen-earnings"
          initial={prefersReducedMotion ? { opacity: 0 } : { x: 16, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={prefersReducedMotion ? APPLE_REDUCED_CROSSFADE : APPLE_SPRING_NAV_PUSH}
        >
          <MobileEarningsView
            onBack={() => handleOpenScreen('home')}
            onOpenSettings={() => handleOpenModule('settings')}
            onSelectPosition={(pos) => {
              const matched = coins.find(
                (c) => c.symbol.toUpperCase() === pos.symbol.toUpperCase()
              );
              if (matched) handleSelectCoin(matched);
            }}
          />
        </motion.div>
      ) : screen === 'apps' ? (
        <motion.div
          key={`screen-apps-${activeModule || 'launcher'}`}
          initial={prefersReducedMotion ? { opacity: 0 } : { x: 14, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={prefersReducedMotion ? APPLE_REDUCED_CROSSFADE : APPLE_SPRING_NAV_PUSH}
          className="min-h-[100dvh] pb-28"
        >
          {activeModule ? (
            <div className="min-h-[100dvh] flex flex-col">
              <header className="px-4 py-3.5 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModule(null)}
                  className="min-h-[40px] px-2 -ml-1 rounded-xl inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-[#C5D1EC] focus-ring"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Hub</span>
                </button>
                <h1 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {MODULE_TITLES[activeModule]}
                </h1>
                {activeModule === 'briefs' ? (
                  <button
                    type="button"
                    onClick={() => setAddBriefModalOpen(true)}
                    className="min-h-[36px] px-3 rounded-full bg-[#1A6BFF] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Brief</span>
                  </button>
                ) : (
                  <div className="w-10 shrink-0" aria-hidden="true" />
                )}
              </header>
              <div className="px-4 py-5">
                {activeModule === 'portfolio' && <PortfolioThesisView />}
                {activeModule === 'briefs' && <DailyBriefsView />}
                {activeModule === 'audit' && <AuditLogView />}
                {activeModule === 'watchlist' && <WatchlistMandateView />}
                {activeModule === 'assets' && <AssetsView />}
                {activeModule === 'activity' && <ActivityView />}
                {activeModule === 'approvals' && <ApprovalsView />}
                {activeModule === 'settings' && <SettingsView />}
              </div>
            </div>
          ) : (
            /* 2x2 Grid Hub Launcher matching the Deep Midnight Sapphire Theme */
            <div className="px-5 pt-5 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                    Hub & Vault Tools
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-[#74819E] mt-0.5">
                    {hubState.account.domain} · {formatGbp(totalCapitalGbp)} Blueprint
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="w-10 h-10 rounded-full bg-white dark:bg-[#111B36] border border-slate-200 dark:border-[#22325C] flex items-center justify-center focus-ring"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-slate-700" />
                  )}
                </button>
              </div>

              {/* Crypto Investor Hub Section */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-medium text-slate-500 dark:text-[#74819E]">
                    Crypto Investor Hub
                  </h2>
                  <button
                    type="button"
                    onClick={() => setAddBriefModalOpen(true)}
                    className="text-xs font-medium text-[#1A6BFF]"
                  >
                    + Add Daily Brief
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      id: 'portfolio' as const,
                      title: 'Portfolio & Thesis',
                      sub: `${formatGbp(totalCapitalGbp)} target`,
                      icon: PieChart,
                      accent: '#3B82F6',
                    },
                    {
                      id: 'briefs' as const,
                      title: 'Daily Briefs',
                      sub: `${hubState.briefs.length} brief${hubState.briefs.length === 1 ? '' : 's'}`,
                      icon: BookOpen,
                      accent: '#10B981',
                    },
                    {
                      id: 'audit' as const,
                      title: 'Audit & Bias Log',
                      sub: `${hubState.auditLogs.length} scored calls`,
                      icon: ClipboardCheck,
                      accent: '#8B5CF6',
                    },
                    {
                      id: 'watchlist' as const,
                      title: 'Signals & Mandate',
                      sub: `${hubState.signals.filter((s) => s.checkedToday).length}/${hubState.signals.length} checked`,
                      icon: Radar,
                      accent: '#F59E0B',
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleOpenModule(card.id)}
                        className="rounded-[20px] p-4 bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1E2C52] text-left space-y-3 active:scale-[0.98] transition-transform focus-ring"
                      >
                        <div
                          style={{ backgroundColor: `${card.accent}20`, color: card.accent }}
                          className="w-9 h-9 rounded-xl flex items-center justify-center"
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                            {card.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-[#667391] mt-0.5">
                            {card.sub}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Vault Security & Execution Section */}
              <section className="space-y-2.5">
                <h2 className="text-xs font-medium text-slate-500 dark:text-[#74819E]">
                  Vault Simulator & Security
                </h2>
                <div className="rounded-[22px] bg-white dark:bg-[#101933] border border-slate-200/80 dark:border-[#1E2C52] divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {[
                    {
                      id: 'assets' as const,
                      title: 'Multi-Chain Assets',
                      sub: formatFiat(totalPortfolioUsd, settings.currency),
                      icon: Wallet,
                    },
                    {
                      id: 'activity' as const,
                      title: 'Transaction Ledger',
                      sub: 'Confirmed & blocked simulations',
                      icon: Activity,
                    },
                    {
                      id: 'approvals' as const,
                      title: 'Token Approvals',
                      sub:
                        atRiskApprovalsCount > 0
                          ? `${atRiskApprovalsCount} approvals need review`
                          : 'All allowances audited',
                      icon: ShieldCheck,
                    },
                    {
                      id: 'settings' as const,
                      title: 'Vault Settings',
                      sub: 'Guardrails, MEV relay, theme',
                      icon: Settings,
                    },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => handleOpenModule(row.id)}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left active:opacity-75 focus-ring"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#182447] flex items-center justify-center text-[#1A6BFF] shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {row.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-[#667391] truncate">
                              {row.sub}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Quick Utilities: Role Mandate + Exports */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMandateDrawerOpen(true)}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101933] border border-slate-200 dark:border-[#1E2C52] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Terminal className="w-3.5 h-3.5 text-[#1A6BFF]" />
                  <span>Role Mandate</span>
                </button>
                <button
                  type="button"
                  onClick={exportJsonBackup}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101933] border border-slate-200 dark:border-[#1E2C52] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <FileJson className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={exportMarkdownBackup}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101933] border border-slate-200 dark:border-[#1E2C52] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-[#28C780]" />
                  <span>Export MD</span>
                </button>
              </div>

              <AppFooter
                variant="mobile"
                onOpenSettings={() => handleOpenModule('settings')}
              />
            </div>
          )}
        </motion.div>
      ) : (
        <MobileHomeView
          coins={coins}
          watchlistIds={watchlistIds}
          earningsTotalUsd={earningsTotalUsd}
          onSelectCoin={handleSelectCoin}
          onOpenEarnings={() => handleOpenScreen('earnings')}
          onOpenWalletsList={() => handleOpenModule('assets')}
          onOpenInvestorBriefs={() => handleOpenModule('briefs')}
          onOpenProfileMenu={() => setProfileSheetOpen(true)}
          onOpenNotifications={() => setAlertsSheetOpen(true)}
          onOpenSettings={() => handleOpenModule('settings')}
        />
      )}

      {/* Signature 1:1 Bottom Navigation Bar with Elevated Glowing Cobalt Action Circle */}
      {showFloatingNav && (
        <nav
          aria-label="Mobile primary navigation"
          className={`fixed bottom-0 inset-x-0 z-30 h-[66px] px-8 border-t border-slate-200/90 dark:border-[#1F2F58]/70 flex items-center justify-between shadow-[0_-8px_28px_rgba(3,7,20,0.08)] dark:shadow-[0_-12px_32px_rgba(2,5,15,0.7)] ${
            settings.reduceTransparency
              ? 'bg-white dark:bg-[#0D162F]'
              : 'bg-white/95 dark:bg-[#0D162F]/95 backdrop-blur-xl'
          }`}
        >
          {/* Left: Home Icon */}
          <button
            type="button"
            onClick={() => handleOpenScreen('home')}
            aria-label="Home portfolio"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors focus-ring ${
              screen === 'home'
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-[#5B698C] hover:text-slate-700 dark:hover:text-[#98A6C7]'
            }`}
          >
            <Home
              className={`w-[22px] h-[22px] ${
                screen === 'home' ? 'fill-current stroke-[1.6]' : 'stroke-[1.9]'
              }`}
            />
          </button>

          {/* Center: Elevated Electric Cobalt Circular Swap / Trade Trigger */}
          <button
            type="button"
            onClick={() => openActionDrawer('swap')}
            aria-label="Send, swap, or receive assets"
            className="w-[54px] h-[54px] -mt-6 rounded-full bg-gradient-to-b from-[#2374FF] to-[#0D52E5] hover:from-[#307EFF] hover:to-[#135CEB] text-white flex items-center justify-center shadow-[0_8px_26px_rgba(24,104,255,0.62)] ring-4 ring-[#F3F6FC] dark:ring-[#0D162F] active:scale-[0.95] transition-transform focus-ring"
          >
            <ArrowLeftRight className="w-[21px] h-[21px] stroke-[2.1]" />
          </button>

          {/* Right: 2x2 Grid Hub / Earnings Apps Trigger */}
          <button
            type="button"
            onClick={() => handleOpenScreen('apps')}
            aria-label="Hub and vault apps"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors focus-ring ${
              screen === 'apps' || screen === 'earnings'
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-[#5B698C] hover:text-slate-700 dark:hover:text-[#98A6C7]'
            }`}
          >
            <LayoutGrid
              className={`w-[22px] h-[22px] ${
                screen === 'apps' || screen === 'earnings'
                  ? 'fill-current stroke-[1.6]'
                  : 'stroke-[1.9]'
              }`}
            />
          </button>
        </nav>
      )}

      {/* Profile & Account Quick Sheet */}
      <SlideOverSheet
        open={profileSheetOpen}
        onClose={() => setProfileSheetOpen(false)}
        ariaLabel="Account and preferences"
        side="right"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-base font-semibold ink-primary truncate">
                {hubState.account.signedIn
                  ? `${hubState.account.name} (Local preview)`
                  : 'Read-only preview (editing paused)'}
              </p>
              <p className="text-xs font-mono ink-secondary truncate mt-0.5">
                {hubState.account.signedIn
                  ? `${hubState.account.email} · ${hubState.account.domain}`
                  : hubState.account.domain}
              </p>
              <p className="text-[11px] ink-muted mt-1">
                {user
                  ? `${cloudStatus === 'synced' ? 'Synced to cloud' : cloudStatus === 'syncing' ? 'Syncing cloud...' : cloudStatus === 'error' ? 'Cloud sync issue · local copy active' : 'Connected with Google'}`
                  : 'Simulated local auth · No live signing or keys'}
              </p>
              {authError && (
                <p className="text-[11px] text-rose-600 dark:text-[#FF7A7A] mt-1">{authError}</p>
              )}
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="px-3 py-2 rounded-xl glass-btn text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-700" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full py-2.5 px-3 rounded-xl glass-btn text-xs font-medium inline-flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out ({user.email || 'Google'})</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => void signInWithGoogle()}
                  className="w-full py-2.5 px-3 rounded-xl btn-primary-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{isSigningIn ? 'Signing in…' : 'Sign in with Google'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleSignedIn}
                  className="w-full py-2.5 px-3 rounded-xl glass-btn text-xs font-medium inline-flex items-center justify-center gap-1.5"
                >
                  {hubState.account.signedIn ? (
                    <>
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Pause editing</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-3.5 h-3.5 text-emerald-600 dark:text-[#10B981]" />
                      <span>Resume preview</span>
                    </>
                  )}
                </button>
              </>
            )}
            <button
              type="button"
              disabled={marketMeta.isRefreshing}
              onClick={() => void refreshMarketPrices()}
              className="w-full py-2 px-3 rounded-xl glass-recessed text-[11px] ink-secondary inline-flex items-center justify-between gap-2 disabled:opacity-60"
            >
              <span>
                {marketMeta.source === 'coingecko-live'
                  ? 'Live market prices'
                  : marketMeta.source === 'cache-stale'
                    ? 'Cached market prices'
                    : 'Snapshot prices'}
              </span>
              <span className="font-mono text-[#1A6BFF]">
                {marketMeta.isRefreshing ? 'Refreshing…' : 'Refresh'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleOpenModule('portfolio')}
              className="p-3 rounded-xl glass-recessed text-left text-xs font-medium ink-primary"
            >
              Investor Hub (£10k)
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileSheetOpen(false);
                handleOpenScreen('earnings');
              }}
              className="p-3 rounded-xl glass-recessed text-left text-xs font-medium ink-primary"
            >
              My Earn & Yield
            </button>
            <button
              type="button"
              onClick={() => handleOpenModule('settings')}
              className="p-3 rounded-xl glass-recessed text-left text-xs font-medium ink-primary"
            >
              Vault Settings
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileSheetOpen(false);
                lockVault();
              }}
              className="p-3 rounded-xl glass-recessed text-left text-xs font-medium text-rose-600 dark:text-[#FF7A7A] inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Vault</span>
            </button>
          </div>
        </div>
      </SlideOverSheet>

      {/* Notifications & Risk Alerts Sheet */}
      <SlideOverSheet
        open={alertsSheetOpen}
        onClose={() => setAlertsSheetOpen(false)}
        ariaLabel="Alerts and daily briefs"
        side="right"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold ink-primary">
              Alerts & Brief Updates
            </h2>
            <button
              type="button"
              onClick={() => handleOpenModule('briefs')}
              className="text-xs font-medium text-[#1A6BFF]"
            >
              Open Briefs
            </button>
          </div>

          <div className="space-y-2.5">
            {atRiskApprovalsCount > 0 && (
              <button
                type="button"
                onClick={() => handleOpenModule('approvals')}
                className="w-full p-3.5 rounded-xl bg-amber-500/[0.08] border border-amber-500/30 text-left"
              >
                <p className="text-xs font-semibold text-amber-700 dark:text-[#FFB547]">
                  {atRiskApprovalsCount} token approval{atRiskApprovalsCount > 1 ? 's' : ''} flagged
                </p>
                <p className="text-xs ink-secondary mt-0.5">
                  Tap to inspect and revoke unlimited spender contracts.
                </p>
              </button>
            )}

            {activeAlerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => handleOpenModule('portfolio')}
                className="w-full p-3.5 rounded-xl bg-rose-500/[0.08] border border-rose-500/30 text-left"
              >
                <p className="text-xs font-semibold text-rose-700 dark:text-[#FF7A7A]">
                  {alert.title}
                </p>
                <p className="text-xs ink-secondary mt-0.5">{alert.detail}</p>
              </button>
            ))}

            {hubState.briefs[0] && (
              <button
                type="button"
                onClick={() => handleOpenModule('briefs')}
                className="w-full p-3.5 rounded-xl glass-recessed text-left"
              >
                <p className="text-[11px] font-mono text-[#1A6BFF]">
                  Latest Brief · {hubState.briefs[0].date}
                </p>
                <p className="text-xs font-medium ink-primary mt-0.5">
                  {hubState.briefs[0].headline}
                </p>
              </button>
            )}
          </div>
        </div>
      </SlideOverSheet>
    </div>
  );
}
