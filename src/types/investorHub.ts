export type WorkspaceMode = 'investor' | 'vault';

export type InvestorTab = 'portfolio' | 'briefs' | 'audit' | 'watchlist';

export type ThemeMode = 'dark' | 'light';

export type BucketId = 'core_sov' | 'smart_contracts' | 'stablecoin_reserve' | 'asymmetric_bets';

export interface BucketMeta {
  id: BucketId;
  label: string;
  shortLabel: string;
  targetPct: number;
  targetGbp: number;
  colorHex: string;
  description: string;
}

export interface InvestorHolding {
  id: string;
  symbol: string;
  name: string;
  custodyNote: string;
  bucketId: BucketId;
  gbpAmount: number;
  thesis: string;
  targetHorizon: string;
  invalidationTrigger: string;
  updatedAt: string;
}

export interface DailyBriefSection {
  macroLiquidity: string;
  onChainDefi: string;
  stablecoinsRwa: string;
  securityCustody: string;
}

export interface BearCaseBiasCheck {
  biasesFlagged: string[];
  bearCaseSummary: string;
  invalidationConditions: string[];
}

export interface DailyBrief {
  id: string;
  date: string; // YYYY-MM-DD
  headline: string;
  regimeNote: string;
  source: 'Seeded Baseline' | 'Ollama 8AM Brief' | 'Manual Note';
  focusTags: string[];
  sections: DailyBriefSection;
  bearCase: BearCaseBiasCheck;
  createdAt: string;
}

export interface AuditRubricScores {
  thesisClarity: number; // 0-5
  dataVerification: number; // 0-5
  riskPositionSizing: number; // 0-5
  biasBearCheck: number; // 0-5
}

export type AuditEntryStatus = 'Active' | 'Invalidated' | 'Reviewed';

export interface AuditLogEntry {
  id: string;
  date: string;
  assetAction: string;
  hypothesis: string;
  invalidationCondition: string;
  biasChecklist: string[];
  rubric: AuditRubricScores;
  humanSignOff: boolean;
  status: AuditEntryStatus;
  createdAt: string;
}

export interface SignalChecklistItem {
  id: string;
  label: string;
  category: string;
  cadence: string;
  targetFocus: string;
  currentReading: string;
  checkedToday: boolean;
  lastCheckedAt: string | null;
}

export interface ThresholdRules {
  minStablecoinPct: number;
  maxBtcDriftPct: number;
  maxFundingRatePct: number;
  minAuditScore: number;
}

export interface InvestorAccountProfile {
  signedIn: boolean;
  name: string;
  email: string;
  domain: string;
}

export interface InvestorHubState {
  holdings: InvestorHolding[];
  briefs: DailyBrief[];
  auditLogs: AuditLogEntry[];
  signals: SignalChecklistItem[];
  thresholds: ThresholdRules;
  rolePromptText: string;
  account: InvestorAccountProfile;
  lastUpdatedAt: string;
}
