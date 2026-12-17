import React, { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Check,
  ClipboardCheck,
  Copy,
  FileJson,
  FileText,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PieChart,
  Plus,
  Radar,
  Settings,
  Shield,
  ShieldCheck,
  Sun,
  Terminal,
  Wallet,
  X,
} from 'lucide-react';
import { ActionDrawer } from './components/ActionDrawer';
import { ActivityView } from './components/ActivityView';
import { ApprovalsView } from './components/ApprovalsView';
import { AssetsView } from './components/AssetsView';
import { OverviewView } from './components/OverviewView';
import { SettingsView } from './components/SettingsView';
import { SlideOverSheet } from './components/SlideOverSheet';
import { ToastStack } from './components/ToastStack';
import { TransactionDetailSheet } from './components/TransactionDetailSheet';
import { AddBriefSheet } from './components/investor/AddBriefSheet';
import { AuditLogView } from './components/investor/AuditLogView';
import { DailyBriefsView } from './components/investor/DailyBriefsView';
import { PortfolioThesisView } from './components/investor/PortfolioThesisView';
import { RoleMandateSheet } from './components/investor/RoleMandateSheet';
import { WatchlistMandateView } from './components/investor/WatchlistMandateView';
import { InvestorHubProvider, useInvestorHub } from './context/InvestorHubContext';
import { useWallet, WalletProvider } from './context/WalletContext';
import { shortenAddress } from './data/initialWalletData';
import {
  APPLE_REDUCED_CROSSFADE,
  APPLE_SPRING_NAV_PUSH,
  APPLE_SPRING_SNAPPY,
} from './motion/appleMotion';
import type { InvestorTab, WorkspaceMode } from './types/investorHub';
import type { NavTab } from './types/wallet';

const VAULT_NAV_ORDER: Record<NavTab, number> = {
  overview: 0,
  assets: 1,
  activity: 2,
  approvals: 3,
  settings: 4,
};

const INVESTOR_NAV_ORDER: Record<InvestorTab, number> = {
  portfolio: 0,
  briefs: 1,
  audit: 2,
  watchlist: 3,
};

const VAULT_NAV_META: Record<
  NavTab,
  { label: string; shortMobile: string; heading: string; subtitle: string; icon: React.ElementType }
> = {
  overview: {
    label: 'Overview',
    shortMobile: 'Overview',
    heading: 'Portfolio overview',
    subtitle: 'Simulate every transfer and swap before signing.',
    icon: LayoutDashboard,
  },
  assets: {
    label: 'Assets',
    shortMobile: 'Assets',
    heading: 'Multi-chain assets',
    subtitle: 'Live holdings across Ethereum, Base, Arbitrum, and Optimism.',
    icon: Wallet,
  },
  activity: {
    label: 'Activity',
    shortMobile: 'Activity',
    heading: 'Transaction ledger',
    subtitle: 'Chronological record of confirmed transfers and intercepted threats.',
    icon: Activity,
  },
  approvals: {
    label: 'Approvals',
    shortMobile: 'Approvals',
    heading: 'Token approvals',
    subtitle: 'Audit active smart contract allowances and revoke unnecessary spenders.',
    icon: ShieldCheck,
  },
  settings: {
    label: 'Settings',
    shortMobile: 'Settings',
    heading: 'Vault settings',
    subtitle: 'Configure guardrails, MEV orderflow relays, and display preferences.',
    icon: Settings,
  },
};

const INVESTOR_NAV_META: Record<
  InvestorTab,
  { label: string; shortMobile: string; heading: string; subtitle: string; icon: React.ElementType }
> = {
  portfolio: {
    label: 'Portfolio & Thesis',
    shortMobile: 'Portfolio',
    heading: 'Portfolio & thesis board',
    subtitle: 'Starter £10,000 target capital blueprint, bucket drift, and invalidation triggers.',
    icon: PieChart,
  },
  briefs: {
    label: 'Daily Briefs',
    shortMobile: 'Briefs',
    heading: 'Daily briefs feed',
    subtitle: 'Role-filtered macro, on-chain, RWA, custody, and bear-case intelligence.',
    icon: BookOpen,
  },
  audit: {
    label: 'Audit & Bias Log',
    shortMobile: 'Audit Log',
    heading: 'Decision audit & bias log',
    subtitle: '20-point process quality rubric with cognitive trap screening and human sign-off.',
    icon: ClipboardCheck,
  },
  watchlist: {
    label: 'Watchlist & Mandate',
    shortMobile: 'Watchlist',
    heading: 'Watchlist, signals & role mandate',
    subtitle: 'Daily macro/custody checklist, allocation thresholds, and role_prompt.txt editor.',
    icon: Radar,
  },
};

function VaultLockScreen() {
  const { unlockVault, settings } = useWallet();
  return (
    <div
      className={`min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6 relative overflow-hidden ${
        settings.reduceTransparency ? 'reduce-transparency' : ''
      }`}
    >
      <div className="relative z-10 w-full max-w-md glass-sheet border border-hairline rounded-2xl p-8 space-y-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/15 dark:bg-[#2DF5C6]/[0.14] border border-emerald-600/30 dark:border-[#2DF5C6]/35 flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5 text-emerald-600 dark:text-[#2DF5C6]" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold ink-primary text-balance">
            Nest Wallet is locked
          </h1>
          <p className="text-sm ink-secondary">
            {settings.walletLabel} · <span className="font-mono">{shortenAddress(settings.walletAddress)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={unlockVault}
          className="w-full py-3 px-4 rounded-xl btn-primary-white font-semibold text-sm inline-flex items-center justify-center gap-2 focus-ring"
        >
          <KeyRound className="w-4 h-4" />
          <span>Unlock with Passkey</span>
        </button>
      </div>
    </div>
  );
}

function WorkspaceShell() {
  const {
    mode,
    activeTab,
    setActiveTab,
    isLocked,
    lockVault,
    settings,
    atRiskApprovalsCount,
    openActionDrawer,
    inspectedTransaction,
    closeTransactionDetail,
    addToast,
  } = useWallet();

  const {
    workspace,
    setWorkspace,
    investorTab,
    setInvestorTab,
    theme,
    toggleTheme,
    state: hubState,
    activeAlerts,
    setAddBriefModalOpen,
    setMandateDrawerOpen,
    toggleSignedIn,
    exportJsonBackup,
    exportMarkdownBackup,
  } = useInvestorHub();

  const prefersReducedMotion = useReducedMotion();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const [vaultDirection, setVaultDirection] = useState<number>(1);
  const prevVaultTabRef = useRef<NavTab>(activeTab);

  const [investorDirection, setInvestorDirection] = useState<number>(1);
  const prevInvestorTabRef = useRef<InvestorTab>(investorTab);

  useEffect(() => {
    if (activeTab !== prevVaultTabRef.current) {
      setVaultDirection(
        VAULT_NAV_ORDER[activeTab] > VAULT_NAV_ORDER[prevVaultTabRef.current] ? 1 : -1
      );
      prevVaultTabRef.current = activeTab;
    }
  }, [activeTab]);

  useEffect(() => {
    if (investorTab !== prevInvestorTabRef.current) {
      setInvestorDirection(
        INVESTOR_NAV_ORDER[investorTab] > INVESTOR_NAV_ORDER[prevInvestorTabRef.current] ? 1 : -1
      );
      prevInvestorTabRef.current = investorTab;
    }
  }, [investorTab]);

  const handleSelectVaultTab = (next: NavTab) => {
    if (next !== activeTab) {
      setVaultDirection(VAULT_NAV_ORDER[next] > VAULT_NAV_ORDER[activeTab] ? 1 : -1);
      prevVaultTabRef.current = next;
      setActiveTab(next);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    setMobileNavOpen(false);
  };

  const handleSelectInvestorTab = (next: InvestorTab) => {
    if (next !== investorTab) {
      setInvestorDirection(
        INVESTOR_NAV_ORDER[next] > INVESTOR_NAV_ORDER[investorTab] ? 1 : -1
      );
      prevInvestorTabRef.current = next;
      setInvestorTab(next);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    setMobileNavOpen(false);
  };

  const handleSwitchWorkspace = (next: WorkspaceMode) => {
    setWorkspace(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMobileNavOpen(false);
  };

  if (isLocked && workspace === 'vault') {
    return <VaultLockScreen />;
  }

  const currentVaultMeta = VAULT_NAV_META[activeTab];
  const currentInvestorMeta = INVESTOR_NAV_META[investorTab];
  const activeHeading =
    workspace === 'investor' ? currentInvestorMeta.heading : currentVaultMeta.heading;
  const activeSubtitle =
    workspace === 'investor' ? currentInvestorMeta.subtitle : currentVaultMeta.subtitle;
  const activeBreadcrumb =
    workspace === 'investor' ? 'Crypto Investor Hub' : currentVaultMeta.label;

  const handleCopyWallet = async () => {
    try {
      await navigator.clipboard.writeText(settings.walletAddress);
    } catch {
      // Clipboard may be restricted in embedded preview
    }
    setCopiedAddr(true);
    addToast({
      tone: 'success',
      title: 'Vault address copied',
      detail: shortenAddress(settings.walletAddress),
    });
    window.setTimeout(() => setCopiedAddr(false), 1800);
  };

  const renderSidebarContent = (variant: 'desktop' | 'mobile') => (
    <div className="flex flex-col h-full">
      {/* Brand Wordmark */}
      <div className="h-14 md:h-16 px-5 border-b border-hairline flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() =>
            workspace === 'investor'
              ? handleSelectInvestorTab('portfolio')
              : handleSelectVaultTab('overview')
          }
          className="flex items-center gap-2.5 text-left focus-ring rounded-md"
        >
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              workspace === 'investor'
                ? 'bg-[#3B82F6] text-white shadow-[0_0_18px_rgba(59,130,246,0.28)]'
                : mode === 'sentinel'
                  ? 'bg-sky-600 dark:bg-[#19C8FF] text-white dark:text-[#050507]'
                  : 'bg-emerald-600 dark:bg-[#2DF5C6] text-white dark:text-[#050507]'
            }`}
          >
            {workspace === 'investor' ? (
              <PieChart className="w-4 h-4 stroke-[2.2]" />
            ) : (
              <Shield className="w-4 h-4 stroke-[2.2]" />
            )}
          </div>
          <span className="font-display text-base font-bold ink-primary whitespace-nowrap">
            Nest Wallet
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden w-9 h-9 rounded-lg row-hover flex items-center justify-center ink-secondary"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Unified Option A Workspace Switcher */}
      <div className="px-3 pt-4 pb-2 shrink-0">
        <div
          role="group"
          aria-label="Select workspace"
          className="grid grid-cols-2 gap-1 p-1 glass-control"
        >
          <button
            type="button"
            onClick={() => handleSwitchWorkspace('investor')}
            className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate focus-ring ${
              workspace === 'investor'
                ? 'glass-thumb ink-primary'
                : 'ink-secondary hover:ink-primary'
            }`}
          >
            Investor Hub
          </button>
          <button
            type="button"
            onClick={() => handleSwitchWorkspace('vault')}
            className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate focus-ring ${
              workspace === 'vault'
                ? 'glass-thumb ink-primary'
                : 'ink-secondary hover:ink-primary'
            }`}
          >
            Vault Simulator
          </button>
        </div>
      </div>

      {/* Contextual Navigation */}
      <LayoutGroup id={`sidebar-nav-${variant}-${workspace}`}>
        <nav aria-label="Primary navigation" className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {workspace === 'investor'
            ? (Object.keys(INVESTOR_NAV_META) as InvestorTab[]).map((tabKey) => {
                const item = INVESTOR_NAV_META[tabKey];
                const Icon = item.icon;
                const active = investorTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => handleSelectInvestorTab(tabKey)}
                    className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap focus-ring ${
                      active ? 'ink-primary' : 'ink-secondary hover:ink-primary row-hover'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`sidebarNavThumb-${variant}-investor`}
                        transition={
                          prefersReducedMotion ? APPLE_REDUCED_CROSSFADE : APPLE_SPRING_SNAPPY
                        }
                        className="absolute inset-0 rounded-xl glass-thumb"
                      />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0 relative z-10">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-[#3B82F6]' : 'ink-muted'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {tabKey === 'portfolio' && activeAlerts.length > 0 && (
                      <span className="font-mono tabular-nums text-xs text-[#EF4444] shrink-0 relative z-10">
                        {activeAlerts.length}
                      </span>
                    )}
                  </button>
                );
              })
            : (Object.keys(VAULT_NAV_META) as NavTab[]).map((tabKey) => {
                const item = VAULT_NAV_META[tabKey];
                const Icon = item.icon;
                const active = activeTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => handleSelectVaultTab(tabKey)}
                    className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap focus-ring ${
                      active ? 'ink-primary' : 'ink-secondary hover:ink-primary row-hover'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`sidebarNavThumb-${variant}-vault`}
                        transition={
                          prefersReducedMotion ? APPLE_REDUCED_CROSSFADE : APPLE_SPRING_SNAPPY
                        }
                        className="absolute inset-0 rounded-xl glass-thumb"
                      />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0 relative z-10">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active
                            ? mode === 'sentinel'
                              ? 'text-sky-600 dark:text-[#19C8FF]'
                              : 'text-emerald-600 dark:text-[#2DF5C6]'
                            : 'ink-muted'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {tabKey === 'approvals' && atRiskApprovalsCount > 0 && (
                      <span className="font-mono tabular-nums text-xs text-amber-600 dark:text-[#FFB547] shrink-0 relative z-10">
                        {atRiskApprovalsCount}
                      </span>
                    )}
                  </button>
                );
              })}
        </nav>
      </LayoutGroup>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-hairline space-y-2 shrink-0">
        {workspace === 'investor' ? (
          <div className="glass-recessed px-3 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium ink-primary truncate">
                  {hubState.account.domain}
                </p>
                <p className="text-[11px] ink-secondary truncate">Read-only research mode</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMandateDrawerOpen(true);
                  setMobileNavOpen(false);
                }}
                title="Open Role Mandate Drawer"
                aria-label="Open Role Mandate Drawer"
                className="w-8 h-8 rounded-lg row-hover flex items-center justify-center ink-secondary hover:ink-primary transition-colors shrink-0 focus-ring"
              >
                <Terminal className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="glass-recessed px-3 py-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleCopyWallet}
              className="min-w-0 text-left group focus-ring rounded"
              title="Copy vault address"
            >
              <p className="text-xs font-medium ink-primary truncate">{settings.walletLabel}</p>
              <p className="font-mono text-[11px] ink-secondary group-hover:ink-primary transition-colors truncate flex items-center gap-1">
                <span>{shortenAddress(settings.walletAddress)}</span>
                {copiedAddr ? (
                  <Check className="w-3 h-3 text-emerald-600 dark:text-[#2DF5C6] shrink-0" />
                ) : (
                  <Copy className="w-3 h-3 ink-muted shrink-0" />
                )}
              </p>
            </button>
            <button
              type="button"
              onClick={lockVault}
              aria-label="Lock vault"
              title="Lock vault"
              className="w-8 h-8 rounded-lg row-hover flex items-center justify-center ink-secondary hover:ink-primary transition-colors shrink-0 focus-ring"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen bg-[var(--bg-canvas)] ink-primary overflow-x-clip relative ${
        settings.reduceTransparency ? 'reduce-transparency' : ''
      }`}
    >
      {/* Subtle Ambient Light Layer (dark theme only for clean light-mode readability) */}
      {!settings.reduceTransparency && theme === 'dark' && (
        <div
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
          aria-hidden="true"
          style={{
            background:
              workspace === 'investor'
                ? 'radial-gradient(620px 480px at 26% 0%, rgba(59,130,246,0.08), transparent 70%), radial-gradient(520px 460px at 95% 45%, rgba(139,92,246,0.06), transparent 70%), radial-gradient(540px 420px at 45% 100%, rgba(16,185,129,0.045), transparent 70%)'
                : mode === 'sentinel'
                  ? 'radial-gradient(620px 480px at 28% 0%, rgba(25,200,255,0.08), transparent 70%), radial-gradient(520px 460px at 95% 45%, rgba(124,92,255,0.06), transparent 70%), radial-gradient(540px 420px at 45% 100%, rgba(25,200,255,0.05), transparent 70%)'
                  : 'radial-gradient(620px 480px at 28% 0%, rgba(45,245,198,0.07), transparent 70%), radial-gradient(520px 460px at 95% 45%, rgba(124,92,255,0.06), transparent 70%), radial-gradient(540px 420px at 45% 100%, rgba(25,200,255,0.045), transparent 70%)',
          }}
        />
      )}

      {/* Main App Shell */}
      <div className="relative z-10 min-h-screen flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 border-r border-hairline bg-rail backdrop-blur-xl sticky top-0 h-screen flex-col">
          {renderSidebarContent('desktop')}
        </aside>

        {/* Main Content Shell */}
        <div className="flex-1 min-w-0 flex flex-col bg-shell">
          {/* Clean 3-Zone Top Bar */}
          <header className="h-14 md:h-16 px-4 md:px-8 border-b border-hairline glass-chrome sticky top-0 z-30 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation and workspace switcher"
                className="lg:hidden min-w-[40px] min-h-[40px] rounded-xl glass-btn flex items-center justify-center ink-strong shrink-0 focus-ring"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
                <span className="ink-muted hidden sm:inline">Nest Wallet</span>
                <span className="ink-muted hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="font-medium ink-primary truncate">{activeBreadcrumb}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl glass-btn inline-flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 focus-ring"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
                <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>

              {workspace === 'investor' ? (
                <button
                  type="button"
                  disabled={!hubState.account.signedIn}
                  onClick={() => setAddBriefModalOpen(true)}
                  className="min-h-[40px] px-3.5 md:px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 btn-primary-white disabled:opacity-45 focus-ring"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sync / Add Daily Brief</span>
                  <span className="sm:hidden">Add Brief</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openActionDrawer('send')}
                  className="min-h-[40px] px-3.5 md:px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 btn-primary-white focus-ring"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>New transaction</span>
                </button>
              )}
            </div>
          </header>

          {/* Main Workspace Canvas (bottom padded on mobile to clear sticky bottom tab bar) */}
          <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-8 py-5 md:py-8 pb-24 lg:pb-10 space-y-6">
            {/* Google Account Profile Header (Investor Hub Scope: wallet.rolanbacalla.online) */}
            {workspace === 'investor' && (
              <section
                aria-label="Authenticated Google account profile header"
                className="surface-panel px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#3B82F6] text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
                    {hubState.account.signedIn ? 'RB' : '?'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-semibold ink-primary">
                        {hubState.account.signedIn
                          ? hubState.account.name
                          : 'Signed out (Read-only preview)'}
                      </span>
                      {hubState.account.signedIn && (
                        <>
                          <span className="ink-muted">·</span>
                          <span className="font-mono ink-secondary truncate">
                            {hubState.account.email}
                          </span>
                        </>
                      )}
                      <span className="ink-muted">·</span>
                      <span className="font-mono text-[#3B82F6]">{hubState.account.domain}</span>
                    </div>
                    <p className="text-[11px] ink-muted mt-0.5">
                      Read-only research boundary · No live signing or keys · Last updated{' '}
                      <span className="font-mono tabular-nums ink-secondary">
                        {new Date(hubState.lastUpdatedAt).toLocaleString()}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={exportJsonBackup}
                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium glass-btn inline-flex items-center gap-1.5 whitespace-nowrap focus-ring"
                  >
                    <FileJson className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span>JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={exportMarkdownBackup}
                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium glass-btn inline-flex items-center gap-1.5 whitespace-nowrap focus-ring"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Markdown</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleSignedIn}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium glass-btn inline-flex items-center gap-1.5 whitespace-nowrap focus-ring"
                  >
                    {hubState.account.signedIn ? (
                      <>
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>Sign in with Google</span>
                      </>
                    )}
                  </button>
                </div>
              </section>
            )}

            {/* Section Title Header */}
            <div className="pb-3 border-b border-hairline">
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold ink-primary text-balance">
                  {activeHeading}
                </h1>
                <p className="text-sm ink-secondary">{activeSubtitle}</p>
              </div>
            </div>

            {/* Active Workspace View */}
            {workspace === 'investor' ? (
              <motion.div
                key={`investor-${investorTab}`}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { y: investorDirection * 12, opacity: 0 }
                }
                animate={{ y: 0, opacity: 1 }}
                transition={
                  prefersReducedMotion ? APPLE_REDUCED_CROSSFADE : APPLE_SPRING_NAV_PUSH
                }
              >
                {investorTab === 'portfolio' && <PortfolioThesisView />}
                {investorTab === 'briefs' && <DailyBriefsView />}
                {investorTab === 'audit' && <AuditLogView />}
                {investorTab === 'watchlist' && <WatchlistMandateView />}
              </motion.div>
            ) : (
              <motion.div
                key={`vault-${activeTab}`}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { y: vaultDirection * 12, opacity: 0 }
                }
                animate={{ y: 0, opacity: 1 }}
                transition={
                  prefersReducedMotion ? APPLE_REDUCED_CROSSFADE : APPLE_SPRING_NAV_PUSH
                }
              >
                {activeTab === 'overview' && <OverviewView />}
                {activeTab === 'assets' && <AssetsView />}
                {activeTab === 'activity' && <ActivityView />}
                {activeTab === 'approvals' && <ApprovalsView />}
                {activeTab === 'settings' && <SettingsView />}
              </motion.div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (375x812 baseline with >= 44x44px tap targets) */}
      <nav
        aria-label="Mobile navigation bar"
        className="lg:hidden fixed bottom-0 inset-x-0 h-14 z-30 glass-chrome border-t border-hairline px-2 flex items-center justify-around"
      >
        {workspace === 'investor'
          ? (Object.keys(INVESTOR_NAV_META) as InvestorTab[]).map((tabKey) => {
              const item = INVESTOR_NAV_META[tabKey];
              const Icon = item.icon;
              const active = investorTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => handleSelectInvestorTab(tabKey)}
                  className={`min-w-[64px] min-h-[44px] px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors focus-ring ${
                    active ? 'text-[#3B82F6] font-semibold' : 'ink-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] leading-none whitespace-nowrap">
                    {item.shortMobile}
                  </span>
                </button>
              );
            })
          : (Object.keys(VAULT_NAV_META) as NavTab[]).map((tabKey) => {
              const item = VAULT_NAV_META[tabKey];
              const Icon = item.icon;
              const active = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => handleSelectVaultTab(tabKey)}
                  className={`min-w-[56px] min-h-[44px] px-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors focus-ring ${
                    active
                      ? mode === 'sentinel'
                        ? 'text-sky-600 dark:text-[#19C8FF] font-semibold'
                        : 'text-emerald-600 dark:text-[#2DF5C6] font-semibold'
                      : 'ink-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] leading-none whitespace-nowrap">
                    {item.shortMobile}
                  </span>
                </button>
              );
            })}
      </nav>

      {/* Mobile Slide-In Workspace & Navigation Sheet */}
      <SlideOverSheet
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        ariaLabel="Navigation menu"
        side="left"
      >
        {renderSidebarContent('mobile')}
      </SlideOverSheet>

      {/* Investor Hub Drawers */}
      <AddBriefSheet />
      <RoleMandateSheet />

      {/* Vault Simulator Drawers */}
      <ActionDrawer />
      <TransactionDetailSheet
        transaction={inspectedTransaction}
        onClose={closeTransactionDetail}
      />

      {/* Live Toast Notifications */}
      <ToastStack />
    </div>
  );
}

export function App() {
  return (
    <WalletProvider>
      <InvestorHubProvider>
        <WorkspaceShell />
      </InvestorHubProvider>
    </WalletProvider>
  );
}

export default App;
