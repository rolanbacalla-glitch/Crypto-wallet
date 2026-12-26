import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BUCKET_META,
  BUCKET_ORDER,
  DEFAULT_ROLE_PROMPT,
  INITIAL_INVESTOR_HUB_STATE,
  formatGbp,
  getRubricTotal,
} from '../data/initialInvestorHubData';
import {
  deleteBriefCloud,
  loadOrSeedCloudWorkspace,
  saveAuditCloud,
  saveBriefCloud,
  saveHoldingCloud,
  updateAuditStatusCloud,
  updateMobileListsCloud,
  updateRolePromptCloud,
  updateSignalCheckCloud,
  updateSignalReadingCloud,
  updateThresholdsCloud,
} from '../lib/investorFirestore';
import type {
  AuditEntryStatus,
  AuditLogEntry,
  BucketId,
  DailyBrief,
  InvestorHolding,
  InvestorHubState,
  InvestorTab,
  ThemeMode,
  ThresholdRules,
  WorkspaceMode,
} from '../types/investorHub';
import { useAuth } from './AuthContext';
import { useWallet } from './WalletContext';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

const INVESTOR_STORAGE_KEY = 'crypto_investor_hub_v1';
const WORKSPACE_STORAGE_KEY = 'nest_active_workspace_v1';
const THEME_STORAGE_KEY = 'nest_theme_mode_v1';

export interface ThresholdAlert {
  id: string;
  severity: 'warn' | 'danger';
  title: string;
  detail: string;
}

export interface BucketSummary {
  bucketId: BucketId;
  label: string;
  shortLabel: string;
  colorHex: string;
  targetPct: number;
  targetGbp: number;
  actualGbp: number;
  actualPct: number;
  driftPct: number;
  holdingsCount: number;
}

interface InvestorHubContextValue {
  workspace: WorkspaceMode;
  setWorkspace: (next: WorkspaceMode) => void;
  investorTab: InvestorTab;
  setInvestorTab: (next: InvestorTab) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (next: ThemeMode) => void;
  state: InvestorHubState;
  totalCapitalGbp: number;
  bucketSummaries: BucketSummary[];
  activeAlerts: ThresholdAlert[];
  mandateDrawerOpen: boolean;
  setMandateDrawerOpen: (open: boolean) => void;
  addBriefModalOpen: boolean;
  setAddBriefModalOpen: (open: boolean) => void;
  updateHolding: (id: string, partial: Partial<InvestorHolding>) => void;
  addBrief: (brief: Omit<DailyBrief, 'id' | 'createdAt'>) => void;
  deleteBrief: (id: string) => void;
  addAuditEntry: (entry: Omit<AuditLogEntry, 'id' | 'createdAt'>) => void;
  updateAuditStatus: (id: string, status: AuditEntryStatus) => void;
  toggleSignalChecked: (id: string) => void;
  updateSignalReading: (id: string, currentReading: string) => void;
  updateThresholds: (partial: Partial<ThresholdRules>) => void;
  updateRolePrompt: (text: string) => void;
  resetRolePrompt: () => void;
  toggleSignedIn: () => void;
  resetToBaseline: () => void;
  exportJsonBackup: () => void;
  exportMarkdownBackup: () => void;
  cloudStatus: CloudSyncStatus;
  cloudWatchlistIds: string[] | null;
  cloudAlertCoinIds: string[] | null;
  syncMobileWatchlist: (ids: string[]) => void;
  syncMobileAlerts: (ids: string[]) => void;
}

const InvestorHubContext = createContext<InvestorHubContextValue | null>(null);

function loadInvestorState(): InvestorHubState {
  try {
    const raw = localStorage.getItem(INVESTOR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<InvestorHubState>;
      if (Array.isArray(parsed.holdings) && parsed.holdings.length > 0) {
        return {
          holdings: parsed.holdings,
          briefs: Array.isArray(parsed.briefs) && parsed.briefs.length > 0
            ? parsed.briefs
            : INITIAL_INVESTOR_HUB_STATE.briefs,
          auditLogs: Array.isArray(parsed.auditLogs)
            ? parsed.auditLogs
            : INITIAL_INVESTOR_HUB_STATE.auditLogs,
          signals: Array.isArray(parsed.signals) && parsed.signals.length > 0
            ? parsed.signals
            : INITIAL_INVESTOR_HUB_STATE.signals,
          thresholds: { ...INITIAL_INVESTOR_HUB_STATE.thresholds, ...(parsed.thresholds || {}) },
          rolePromptText:
            typeof parsed.rolePromptText === 'string' && parsed.rolePromptText.trim()
              ? parsed.rolePromptText
              : DEFAULT_ROLE_PROMPT,
          account: { ...INITIAL_INVESTOR_HUB_STATE.account, ...(parsed.account || {}) },
          lastUpdatedAt: parsed.lastUpdatedAt || INITIAL_INVESTOR_HUB_STATE.lastUpdatedAt,
        };
      }
    }
  } catch {
    // Fallback cleanly to baseline
  }
  return INITIAL_INVESTOR_HUB_STATE;
}

function loadWorkspace(): WorkspaceMode {
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (raw === 'vault' || raw === 'investor') return raw;
  } catch {
    // ignore
  }
  return 'investor';
}

function loadTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // ignore
  }
  return 'dark';
}

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function InvestorHubProvider({ children }: { children: React.ReactNode }) {
  const { addToast } = useWallet();
  const { user, authReady } = useAuth();
  const [workspace, setWorkspaceState] = useState<WorkspaceMode>(loadWorkspace);
  const [investorTab, setInvestorTab] = useState<InvestorTab>('portfolio');
  const [theme, setThemeState] = useState<ThemeMode>(loadTheme);
  const [state, setState] = useState<InvestorHubState>(loadInvestorState);
  const [mandateDrawerOpen, setMandateDrawerOpen] = useState(false);
  const [addBriefModalOpen, setAddBriefModalOpen] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>('local');
  const [cloudWatchlistIds, setCloudWatchlistIds] = useState<string[] | null>(null);
  const [cloudAlertCoinIds, setCloudAlertCoinIds] = useState<string[] | null>(null);

  const syncedUidRef = useRef<string | null>(null);
  const debounceTimersRef = useRef<Map<string, number>>(new Map());
  const stateRef = useRef<InvestorHubState>(state);
  stateRef.current = state;

  const scheduleCloudWrite = useCallback((key: string, fn: () => Promise<void>, delayMs = 1100) => {
    const prevTimer = debounceTimersRef.current.get(key);
    if (prevTimer) window.clearTimeout(prevTimer);
    const nextTimer = window.setTimeout(() => {
      debounceTimersRef.current.delete(key);
      void fn().catch((err) => {
        console.error(`Cloud sync error (${key}):`, err);
        setCloudStatus('error');
      });
    }, delayMs);
    debounceTimersRef.current.set(key, nextTimer);
  }, []);

  useEffect(() => {
    const timers = debounceTimersRef.current;
    return () => {
      for (const id of timers.values()) {
        window.clearTimeout(id);
      }
      timers.clear();
    };
  }, []);

  // Load or seed per-user Firestore workspace when Firebase Auth resolves
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      syncedUidRef.current = null;
      setCloudStatus('local');
      setCloudWatchlistIds(null);
      setCloudAlertCoinIds(null);
      return;
    }
    if (!user.emailVerified) {
      setCloudStatus('local');
      return;
    }
    if (syncedUidRef.current === user.uid) return;
    syncedUidRef.current = user.uid;

    let cancelled = false;
    setCloudStatus('syncing');

    let initialWatch: string[] = ['coin-trx', 'coin-eth', 'coin-dot', 'coin-btc', 'coin-sol'];
    let initialAlerts: string[] = [];
    try {
      const w = localStorage.getItem('nest_mobile_watchlist_v1');
      if (w) {
        const parsed = JSON.parse(w);
        if (Array.isArray(parsed)) initialWatch = parsed.filter((x): x is string => typeof x === 'string');
      }
      const a = localStorage.getItem('nest_mobile_alerts_v1');
      if (a) {
        const parsed = JSON.parse(a);
        if (Array.isArray(parsed)) initialAlerts = parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore storage errors
    }

    void loadOrSeedCloudWorkspace(user, stateRef.current, initialWatch, initialAlerts)
      .then((loaded) => {
        if (cancelled) return;
        setState(loaded.state);
        setCloudWatchlistIds(loaded.watchlistIds);
        setCloudAlertCoinIds(loaded.alertCoinIds);
        setCloudStatus('synced');
        addToast({
          tone: 'success',
          title: loaded.seeded ? 'Workspace backed up to cloud' : 'Cloud workspace synced',
          detail: user.email || 'Signed in with Google',
        });
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Cloud workspace load failed:', err);
        setCloudStatus('error');
        syncedUidRef.current = null;
        addToast({
          tone: 'warning',
          title: 'Cloud sync unavailable',
          detail: 'Continuing in local browser mode.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [addToast, authReady, user]);

  // Sync `.dark` class on <html> cleanly without CSS inversion hacks
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(INVESTOR_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const setWorkspace = useCallback((next: WorkspaceMode) => {
    setWorkspaceState(next);
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const updateHolding = useCallback(
    (id: string, partial: Partial<InvestorHolding>) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const nextHoldings = prev.holdings.map((h) =>
          h.id === id ? { ...h, ...partial, updatedAt: now } : h
        );
        const updated = nextHoldings.find((h) => h.id === id);
        if (updated && user?.emailVerified && syncedUidRef.current === user.uid) {
          scheduleCloudWrite(`holding-${id}`, () => saveHoldingCloud(user.uid, updated));
        }
        return {
          ...prev,
          lastUpdatedAt: now,
          holdings: nextHoldings,
        };
      });
    },
    [scheduleCloudWrite, user]
  );

  const addBrief = useCallback(
    (brief: Omit<DailyBrief, 'id' | 'createdAt'>) => {
      const now = new Date().toISOString();
      const created: DailyBrief = {
        ...brief,
        id: `brief-${Date.now()}`,
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        lastUpdatedAt: now,
        briefs: [created, ...prev.briefs],
      }));
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        void saveBriefCloud(user.uid, created).catch((err) => {
          console.error('saveBriefCloud error:', err);
          setCloudStatus('error');
        });
      }
      addToast({
        tone: 'success',
        title: 'Daily brief added',
        detail: `${brief.date} · ${brief.headline}`,
      });
    },
    [addToast, user]
  );

  const deleteBrief = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        lastUpdatedAt: now,
        briefs: prev.briefs.filter((b) => b.id !== id),
      }));
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        void deleteBriefCloud(user.uid, id).catch((err) => {
          console.error('deleteBriefCloud error:', err);
          setCloudStatus('error');
        });
      }
      addToast({
        tone: 'info',
        title: 'Brief removed from feed',
      });
    },
    [addToast, user]
  );

  const addAuditEntry = useCallback(
    (entry: Omit<AuditLogEntry, 'id' | 'createdAt'>) => {
      const now = new Date().toISOString();
      const created: AuditLogEntry = {
        ...entry,
        id: `audit-${Date.now()}`,
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        lastUpdatedAt: now,
        auditLogs: [created, ...prev.auditLogs],
      }));
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        void saveAuditCloud(user.uid, created).catch((err) => {
          console.error('saveAuditCloud error:', err);
          setCloudStatus('error');
        });
      }
      const totalScore = getRubricTotal(entry.rubric);
      addToast({
        tone: totalScore >= state.thresholds.minAuditScore ? 'success' : 'warning',
        title: `Decision logged (${totalScore}/20)`,
        detail: entry.assetAction,
      });
    },
    [addToast, state.thresholds.minAuditScore, user]
  );

  const updateAuditStatus = useCallback(
    (id: string, status: AuditEntryStatus) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        lastUpdatedAt: now,
        auditLogs: prev.auditLogs.map((item) =>
          item.id === id ? { ...item, status } : item
        ),
      }));
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        void updateAuditStatusCloud(user.uid, id, status).catch((err) => {
          console.error('updateAuditStatusCloud error:', err);
          setCloudStatus('error');
        });
      }
    },
    [user]
  );

  const toggleSignalChecked = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const nextSignals = prev.signals.map((sig) =>
          sig.id === id
            ? {
                ...sig,
                checkedToday: !sig.checkedToday,
                lastCheckedAt: !sig.checkedToday ? now : sig.lastCheckedAt,
              }
            : sig
        );
        const target = nextSignals.find((s) => s.id === id);
        if (target && user?.emailVerified && syncedUidRef.current === user.uid) {
          void updateSignalCheckCloud(user.uid, id, target.checkedToday, target.lastCheckedAt).catch(
            (err) => {
              console.error('updateSignalCheckCloud error:', err);
              setCloudStatus('error');
            }
          );
        }
        return {
          ...prev,
          lastUpdatedAt: now,
          signals: nextSignals,
        };
      });
    },
    [user]
  );

  const updateSignalReading = useCallback(
    (id: string, currentReading: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        lastUpdatedAt: now,
        signals: prev.signals.map((sig) =>
          sig.id === id ? { ...sig, currentReading } : sig
        ),
      }));
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        scheduleCloudWrite(`signal-reading-${id}`, () =>
          updateSignalReadingCloud(user.uid, id, currentReading)
        );
      }
    },
    [scheduleCloudWrite, user]
  );

  const updateThresholds = useCallback(
    (partial: Partial<ThresholdRules>) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const nextThresholds = { ...prev.thresholds, ...partial };
        if (user?.emailVerified && syncedUidRef.current === user.uid) {
          scheduleCloudWrite('thresholds', () => updateThresholdsCloud(user.uid, nextThresholds));
        }
        return {
          ...prev,
          lastUpdatedAt: now,
          thresholds: nextThresholds,
        };
      });
    },
    [scheduleCloudWrite, user]
  );

  const updateRolePrompt = useCallback(
    (text: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        lastUpdatedAt: now,
        rolePromptText: text,
      }));
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        scheduleCloudWrite('rolePrompt', () => updateRolePromptCloud(user.uid, text));
      }
    },
    [scheduleCloudWrite, user]
  );

  const resetRolePrompt = useCallback(() => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      lastUpdatedAt: now,
      rolePromptText: DEFAULT_ROLE_PROMPT,
    }));
    if (user?.emailVerified && syncedUidRef.current === user.uid) {
      scheduleCloudWrite(
        'rolePrompt',
        () => updateRolePromptCloud(user.uid, DEFAULT_ROLE_PROMPT),
        200
      );
    }
    addToast({
      tone: 'info',
      title: 'Role mandate reset to default',
    });
  }, [addToast, scheduleCloudWrite, user]);

  const syncMobileWatchlist = useCallback(
    (ids: string[]) => {
      setCloudWatchlistIds(ids);
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        scheduleCloudWrite('watchlistIds', () => updateMobileListsCloud(user.uid, 'watchlistIds', ids));
      }
    },
    [scheduleCloudWrite, user]
  );

  const syncMobileAlerts = useCallback(
    (ids: string[]) => {
      setCloudAlertCoinIds(ids);
      if (user?.emailVerified && syncedUidRef.current === user.uid) {
        scheduleCloudWrite('alertCoinIds', () => updateMobileListsCloud(user.uid, 'alertCoinIds', ids));
      }
    },
    [scheduleCloudWrite, user]
  );

  const toggleSignedIn = useCallback(() => {
    setState((prev) => {
      const nextSignedIn = !prev.account.signedIn;
      addToast({
        tone: 'info',
        title: nextSignedIn
          ? 'Local preview session active'
          : 'Research workspace locked to read-only',
        detail: nextSignedIn
          ? `Simulated profile: ${prev.account.email} (no external OAuth).`
          : 'Switch back to local preview mode to resume editing.',
      });
      return {
        ...prev,
        account: { ...prev.account, signedIn: nextSignedIn },
      };
    });
  }, [addToast]);

  const resetToBaseline = useCallback(() => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...INITIAL_INVESTOR_HUB_STATE,
      account: prev.account,
      lastUpdatedAt: now,
    }));
    addToast({
      tone: 'info',
      title: 'Investor Hub reset to £10,000 baseline',
      detail: 'Allocations, December 17 brief, audit journal, and signals restored.',
    });
  }, [addToast]);

  const totalCapitalGbp = useMemo(
    () => state.holdings.reduce((sum, h) => sum + Math.max(0, h.gbpAmount), 0),
    [state.holdings]
  );

  const bucketSummaries: BucketSummary[] = useMemo(() => {
    return BUCKET_ORDER.map((bucketId) => {
      const meta = BUCKET_META[bucketId];
      const matches = state.holdings.filter((h) => h.bucketId === bucketId);
      const actualGbp = matches.reduce((sum, h) => sum + Math.max(0, h.gbpAmount), 0);
      const actualPct = totalCapitalGbp > 0 ? (actualGbp / totalCapitalGbp) * 100 : 0;
      const driftPct = actualPct - meta.targetPct;
      return {
        bucketId,
        label: meta.label,
        shortLabel: meta.shortLabel,
        colorHex: meta.colorHex,
        targetPct: meta.targetPct,
        targetGbp: meta.targetGbp,
        actualGbp,
        actualPct,
        driftPct,
        holdingsCount: matches.length,
      };
    });
  }, [state.holdings, totalCapitalGbp]);

  const activeAlerts: ThresholdAlert[] = useMemo(() => {
    const alerts: ThresholdAlert[] = [];
    const stableBucket = bucketSummaries.find((b) => b.bucketId === 'stablecoin_reserve');
    const btcBucket = bucketSummaries.find((b) => b.bucketId === 'core_sov');

    if (stableBucket && stableBucket.actualPct < state.thresholds.minStablecoinPct) {
      alerts.push({
        id: 'alert-stablecoin-floor',
        severity: 'danger',
        title: `Dry powder below ${state.thresholds.minStablecoinPct}% threshold`,
        detail: `Stablecoin reserve is currently ${stableBucket.actualPct.toFixed(1)}% (${formatGbp(stableBucket.actualGbp)}), reducing crash-deployment buffer.`,
      });
    }

    if (btcBucket && Math.abs(btcBucket.driftPct) > state.thresholds.maxBtcDriftPct) {
      alerts.push({
        id: 'alert-btc-drift',
        severity: 'warn',
        title: `Core Store of Value drifted ${btcBucket.driftPct > 0 ? '+' : ''}${btcBucket.driftPct.toFixed(1)}%`,
        detail: `BTC is at ${btcBucket.actualPct.toFixed(1)}% against your 50% target (tolerance ±${state.thresholds.maxBtcDriftPct}%).`,
      });
    }

    const lowScoreActive = state.auditLogs.filter(
      (entry) => entry.status === 'Active' && getRubricTotal(entry.rubric) < state.thresholds.minAuditScore
    );
    if (lowScoreActive.length > 0) {
      alerts.push({
        id: 'alert-low-audit-score',
        severity: 'warn',
        title: `${lowScoreActive.length} active call${lowScoreActive.length > 1 ? 's' : ''} below ${state.thresholds.minAuditScore}/20 audit bar`,
        detail: 'Review thesis clarity or bias checks in the Audit & Bias Log.',
      });
    }

    return alerts;
  }, [bucketSummaries, state.auditLogs, state.thresholds]);

  const exportJsonBackup = useCallback(() => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const payload = {
      exportedAt: new Date().toISOString(),
      scope: state.account.domain,
      totalCapitalGbp,
      ...state,
    };
    downloadFile(
      `crypto-investor-hub-${dateStamp}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    addToast({
      tone: 'success',
      title: 'JSON backup exported',
      detail: `crypto-investor-hub-${dateStamp}.json downloaded`,
    });
  }, [addToast, state, totalCapitalGbp]);

  const exportMarkdownBackup = useCallback(() => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const lines: string[] = [
      `# Crypto Investor Hub Backup (${dateStamp})`,
      `- Account Scope: ${state.account.email} (${state.account.domain})`,
      `- Total Capital: ${formatGbp(totalCapitalGbp)}`,
      `- Last Updated: ${state.lastUpdatedAt}`,
      '',
      '## 1. Portfolio Allocation & Theses',
      ...state.holdings.map((h) => {
        const share = totalCapitalGbp > 0 ? ((h.gbpAmount / totalCapitalGbp) * 100).toFixed(1) : '0.0';
        return [
          `### ${h.symbol} — ${h.name} (${formatGbp(h.gbpAmount)} · ${share}%)`,
          `- Bucket: ${BUCKET_META[h.bucketId].label} · Custody: ${h.custodyNote}`,
          `- Target Horizon: ${h.targetHorizon}`,
          `- Thesis: ${h.thesis}`,
          `- Invalidation Trigger: ${h.invalidationTrigger}`,
          '',
        ].join('\n');
      }),
      '## 2. Daily Briefs',
      ...state.briefs.map((b) =>
        [
          `### ${b.date} — ${b.headline}`,
          `- Regime: ${b.regimeNote} · Source: ${b.source}`,
          `- Macro & Liquidity: ${b.sections.macroLiquidity}`,
          `- On-Chain & DeFi: ${b.sections.onChainDefi}`,
          `- Stablecoins & RWA: ${b.sections.stablecoinsRwa}`,
          `- Security & Custody: ${b.sections.securityCustody}`,
          `- Bear Case / Bias Check (${b.bearCase.biasesFlagged.join(', ')}): ${b.bearCase.bearCaseSummary}`,
          '',
        ].join('\n')
      ),
      '## 3. 20-Point Audit & Bias Log',
      ...state.auditLogs.map((a) => {
        const total = getRubricTotal(a.rubric);
        return `- **${a.date} | ${a.assetAction}** (${total}/20 · ${a.status} · Sign-Off: ${a.humanSignOff ? 'Yes' : 'No'})\n  - Hypothesis: ${a.hypothesis}\n  - Invalidation: ${a.invalidationCondition}\n  - Biases Checked: ${a.biasChecklist.join(', ') || 'None'}`;
      }),
      '',
      '## 4. Role Mandate (`role_prompt.txt`)',
      '```markdown',
      state.rolePromptText,
      '```',
    ];
    downloadFile(`crypto-investor-hub-${dateStamp}.md`, lines.join('\n'), 'text/markdown');
    addToast({
      tone: 'success',
      title: 'Markdown backup exported',
      detail: `crypto-investor-hub-${dateStamp}.md downloaded`,
    });
  }, [addToast, state, totalCapitalGbp]);

  const value: InvestorHubContextValue = {
    workspace,
    setWorkspace,
    investorTab,
    setInvestorTab,
    theme,
    toggleTheme,
    setTheme,
    state,
    totalCapitalGbp,
    bucketSummaries,
    activeAlerts,
    mandateDrawerOpen,
    setMandateDrawerOpen,
    addBriefModalOpen,
    setAddBriefModalOpen,
    updateHolding,
    addBrief,
    deleteBrief,
    addAuditEntry,
    updateAuditStatus,
    toggleSignalChecked,
    updateSignalReading,
    updateThresholds,
    updateRolePrompt,
    resetRolePrompt,
    toggleSignedIn,
    resetToBaseline,
    exportJsonBackup,
    exportMarkdownBackup,
    cloudStatus,
    cloudWatchlistIds,
    cloudAlertCoinIds,
    syncMobileWatchlist,
    syncMobileAlerts,
  };

  return <InvestorHubContext.Provider value={value}>{children}</InvestorHubContext.Provider>;
}

export function useInvestorHub() {
  const ctx = useContext(InvestorHubContext);
  if (!ctx) {
    throw new Error('useInvestorHub must be used inside InvestorHubProvider');
  }
  return ctx;
}
