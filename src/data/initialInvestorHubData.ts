import type {
  AuditLogEntry,
  BucketId,
  BucketMeta,
  DailyBrief,
  InvestorHolding,
  InvestorHubState,
  SignalChecklistItem,
  ThresholdRules,
} from '../types/investorHub';

export const BUCKET_META: Record<BucketId, BucketMeta> = {
  core_sov: {
    id: 'core_sov',
    label: 'Core Store of Value',
    shortLabel: 'Store of Value',
    targetPct: 50,
    targetGbp: 5000,
    colorHex: '#3B82F6',
    description: 'Long-horizon monetary anchor kept strictly in air-gapped or hardware cold storage.',
  },
  smart_contracts: {
    id: 'smart_contracts',
    label: 'Smart Contracts & Tokenomics 2.0',
    shortLabel: 'Smart Contracts',
    targetPct: 25,
    targetGbp: 2500,
    colorHex: '#10B981',
    description: 'Fee-capturing base layers and execution networks with verifiable real yield and burn.',
  },
  stablecoin_reserve: {
    id: 'stablecoin_reserve',
    label: 'Stablecoin Reserve (Dry Powder)',
    shortLabel: 'Dry Powder',
    targetPct: 20,
    targetGbp: 2000,
    colorHex: '#F59E0B',
    description: 'Liquid USDC reserve for volatility drawdowns, limit bids, and black-swan protection.',
  },
  asymmetric_bets: {
    id: 'asymmetric_bets',
    label: 'Asymmetric Bets (RWA / AI x Crypto)',
    shortLabel: 'Asymmetric Bets',
    targetPct: 5,
    targetGbp: 500,
    colorHex: '#8B5CF6',
    description: 'Sized small to survive total drawdown while capturing oracle, RWA, or verifiable compute adoption.',
  },
};

export const BUCKET_ORDER: BucketId[] = [
  'core_sov',
  'smart_contracts',
  'stablecoin_reserve',
  'asymmetric_bets',
];

export const COGNITIVE_BIAS_OPTIONS = [
  'Anchoring',
  'Recency Bias',
  'FOMO',
  'Loss Aversion',
  'Confirmation Bias',
  'Disposition Effect',
];

export const INITIAL_HOLDINGS: InvestorHolding[] = [
  {
    id: 'hold-btc',
    symbol: 'BTC',
    name: 'Bitcoin',
    custodyNote: 'Cold Storage',
    bucketId: 'core_sov',
    gbpAmount: 5000,
    thesis:
      'Sovereign-grade hard monetary asset absorbing institutional ETF allocations and fiscal debasement risk with deterministic issuance.',
    targetHorizon: '4+ years (Full cycle core)',
    invalidationTrigger:
      'Sustained 6-month US spot ETF net outflows paired with protocol-level security regression or sovereign custody bans in G7.',
    updatedAt: '2026-12-17T08:00:00Z',
  },
  {
    id: 'hold-eth',
    symbol: 'ETH',
    name: 'Ethereum',
    custodyNote: 'L1 / Native Vault',
    bucketId: 'smart_contracts',
    gbpAmount: 1500,
    thesis:
      'Neutral settlement layer for institutional RWA tokenization and L2 rollup blobs with predictable net-issuance discipline.',
    targetHorizon: '2–4 years',
    invalidationTrigger:
      'L2 fee compression permanently breaking L1 blob fee capture while RWA settlement migrates off EVM entirely.',
    updatedAt: '2026-12-17T08:00:00Z',
  },
  {
    id: 'hold-sol',
    symbol: 'SOL',
    name: 'Solana',
    custodyNote: 'Hardware Delegated',
    bucketId: 'smart_contracts',
    gbpAmount: 1000,
    thesis:
      'High-throughput consumer execution layer winning low-latency DEX orderflow, stablecoin payments, and Firedancer client diversity.',
    targetHorizon: '18–36 months',
    invalidationTrigger:
      'Recurring consensus halts (>2 outages in 12 months) or sustained loss of DEX volume share to competing monolithic chains.',
    updatedAt: '2026-12-17T08:00:00Z',
  },
  {
    id: 'hold-usdc',
    symbol: 'USDC',
    name: 'USD Coin',
    custodyNote: 'Liquid Reserve',
    bucketId: 'stablecoin_reserve',
    gbpAmount: 2000,
    thesis:
      'Regulated dry-powder hedge preserved exclusively for 25–40% systemic drawdowns when perp funding resets negative.',
    targetHorizon: 'Permanent 15–25% buffer',
    invalidationTrigger:
      'Issuer reserve audit failure, de-peg >1.5% on secondary venues, or reserve weight slipping below 15% outside active crash deployment.',
    updatedAt: '2026-12-17T08:00:00Z',
  },
  {
    id: 'hold-link',
    symbol: 'LINK',
    name: 'Chainlink',
    custodyNote: 'Oracle Infra',
    bucketId: 'asymmetric_bets',
    gbpAmount: 300,
    thesis:
      'Default cross-chain interoperability (CCIP) and Proof-of-Reserve standard connecting traditional fund custodians to public ledgers.',
    targetHorizon: '2–3 years',
    invalidationTrigger:
      'Major banks adopt an alternative open settlement messaging rail and protocol fee capture fails to scale with CCIP volume.',
    updatedAt: '2026-12-17T08:00:00Z',
  },
  {
    id: 'hold-other',
    symbol: 'OTHER',
    name: 'High-Conviction RWA / AI',
    custodyNote: 'Sleeved Sandbox',
    bucketId: 'asymmetric_bets',
    gbpAmount: 200,
    thesis:
      'Bounded speculative sleeve reserved for audited on-chain T-bill/credit RWA rails or verifiable decentralized AI compute with real usage.',
    targetHorizon: '12–24 months (Strict cap)',
    invalidationTrigger:
      'Token emissions exceed genuine protocol fee burn by >3x over two consecutive quarters or governance capture occurs.',
    updatedAt: '2026-12-17T08:00:00Z',
  },
];

export const INITIAL_BRIEFS: DailyBrief[] = [
  {
    id: 'brief-2026-12-17',
    date: '2026-12-17',
    headline: 'Year-end liquidity digestion, resilient RWA float, and custody discipline',
    regimeNote: 'Neutral-Constructive · Real yields sticky, dry powder elevated',
    source: 'Seeded Baseline',
    focusTags: ['Macro', 'On-Chain', 'RWA', 'Custody'],
    sections: {
      macroLiquidity:
        'Front-end Treasury yields remain sticky following cautious December FOMC dot-plot guidance, keeping cross-asset correlation between high-beta AI equities and crypto elevated during US market hours. However, rolling 10-day US spot BTC and ETH ETF net inflows stayed modestly positive as tax-loss rebalancing rotates toward core large-cap exposure.',
      onChainDefi:
        'Aggregate perpetual open interest cooled 11% from early-month highs without triggering cascading liquidations, resetting 8-hour funding rates to balanced 0.01–0.02% bands. Blue-chip lending protocols maintain healthy utilization (58–66%) with zero bad-debt accrual, and protocol fee revenue continues concentrating around top DEXs and liquid staking primitives.',
      stablecoinsRwa:
        'Total stablecoin circulating supply remains sticky near cycle highs, signaling capital is parked on-chain as dry powder rather than exiting back to fiat rails. Tokenized Treasury and private-credit RWA vaults added incremental institutional AUM this week under clearer US/EU settlement guidance, validating our 20% USDC reserve plus bounded LINK/RWA sleeve.',
      securityCustody:
        'Two mid-tier bridge front-end phishing incidents surfaced over the last 72 hours via compromised DNS records, underscoring why hardware signing and zero-allowance hygiene remain non-negotiable. Cold storage keys remain isolated, and we continue tracking NIST post-quantum signature roadmap readiness across major hardware firmware vendors.',
    },
    bearCase: {
      biasesFlagged: ['Recency Bias', 'Anchoring'],
      bearCaseSummary:
        'Strong year-to-date performance invites anchoring to recent highs and assuming ETF inflows automatically absorb a sudden macro liquidity shock. Thin holiday orderbooks around late December could amplify a 15–20% wick if real yields spike or AI equity multiples compress.',
      invalidationConditions: [
        '5+ consecutive days of >$400M US spot BTC ETF net outflows paired with rising 10Y real yields.',
        '8h perpetual funding spiking above 0.05% while spot volume stalls — signals over-leveraged retail chasing.',
        'Stablecoin reserve dropping below 15% without a predefined drawdown limit order trigger.',
      ],
    },
    createdAt: '2026-12-17T08:00:00Z',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'audit-103',
    date: '2026-12-16',
    assetAction: 'Hold 20% USDC Dry Powder Reserve',
    hypothesis:
      'Maintain £2,000 USDC unallocated through December FOMC & holiday thin liquidity rather than chasing stretched L1 breakouts.',
    invalidationCondition:
      'Deploy first 25% tranche (£500) only if BTC/ETH experience a >=18% spot drawdown with perp funding normalizing <=0.005%.',
    biasChecklist: ['FOMO', 'Recency Bias'],
    rubric: {
      thesisClarity: 5,
      dataVerification: 5,
      riskPositionSizing: 5,
      biasBearCheck: 4,
    },
    humanSignOff: true,
    status: 'Active',
    createdAt: '2026-12-16T09:15:00Z',
  },
  {
    id: 'audit-102',
    date: '2026-12-09',
    assetAction: 'Rebalance LINK + RWA Sleeve at 5% Cap (£500)',
    hypothesis:
      'Keep asymmetric RWA & oracle bets strictly capped at 5% of total capital (£300 LINK / £200 OTHER) so total loss impacts <5% of portfolio.',
    invalidationCondition:
      'Trim back to 5% if rally pushes bucket past 8% or exit if CCIP/RWA protocol fee revenue stalls for two quarters.',
    biasChecklist: ['Confirmation Bias', 'Anchoring'],
    rubric: {
      thesisClarity: 4,
      dataVerification: 4,
      riskPositionSizing: 5,
      biasBearCheck: 4,
    },
    humanSignOff: true,
    status: 'Reviewed',
    createdAt: '2026-12-09T10:30:00Z',
  },
  {
    id: 'audit-101',
    date: '2026-11-22',
    assetAction: 'Reject Leveraged Perp Basis Trade',
    hypothesis:
      'Avoid chasing 19% annualized funding capture on mid-cap alts due to smart-contract & ADL liquidation tail risk.',
    invalidationCondition:
      'Condition triggered: altcoin perp funding flipped negative within 9 days, validating pass decision and preserving principal.',
    biasChecklist: ['FOMO', 'Loss Aversion'],
    rubric: {
      thesisClarity: 4,
      dataVerification: 4,
      riskPositionSizing: 4,
      biasBearCheck: 4,
    },
    humanSignOff: true,
    status: 'Invalidated',
    createdAt: '2026-11-22T14:20:00Z',
  },
];

export const INITIAL_SIGNALS: SignalChecklistItem[] = [
  {
    id: 'sig-etf',
    label: 'US Spot BTC & ETH ETF Net Flows',
    category: 'Macro & Flows',
    cadence: 'Daily · 08:00 UTC',
    targetFocus: 'Check 5-day rolling inflow/outflow momentum vs. price action.',
    currentReading: '+$185M 5D rolling net inflow',
    checkedToday: true,
    lastCheckedAt: '2026-12-17T08:05:00Z',
  },
  {
    id: 'sig-fomc',
    label: 'FOMC Rate Trajectory & 10Y Real Yields',
    category: 'Macro & Liquidity',
    cadence: 'Daily · US Open',
    targetFocus: 'Watch US 10Y TIPS real yield and Fed funds implied cuts.',
    currentReading: '10Y TIPS ~2.05% · Cautious hold bias',
    checkedToday: true,
    lastCheckedAt: '2026-12-17T08:06:00Z',
  },
  {
    id: 'sig-stables',
    label: 'Total Stablecoin Circulating Supply (7D Δ)',
    category: 'Liquidity & RWA',
    cadence: 'Daily',
    targetFocus: 'Verify on-chain dry powder is growing or holding flat rather than redeeming.',
    currentReading: '+0.8% 7D supply expansion',
    checkedToday: false,
    lastCheckedAt: null,
  },
  {
    id: 'sig-funding',
    label: 'Perpetual Funding Rates & Open Interest',
    category: 'Derivatives Health',
    cadence: 'Daily',
    targetFocus: 'Flag frothy leverage if 8h funding stays > 0.05% across majors.',
    currentReading: '+0.014% avg 8h funding (healthy)',
    checkedToday: false,
    lastCheckedAt: null,
  },
  {
    id: 'sig-custody',
    label: 'Exchange Security & Hardware Firmware Notices',
    category: 'Security & Custody',
    cadence: 'Daily',
    targetFocus: 'Audit DNS/front-end exploit advisories and cold-signer firmware releases.',
    currentReading: '2 bridge DNS alerts flagged · Hardware clean',
    checkedToday: false,
    lastCheckedAt: null,
  },
];

export const INITIAL_THRESHOLDS: ThresholdRules = {
  minStablecoinPct: 15,
  maxBtcDriftPct: 10,
  maxFundingRatePct: 0.05,
  minAuditScore: 14,
};

export const DEFAULT_ROLE_PROMPT = `# CRYPTO INVESTOR RESEARCH MANDATE (role_prompt.txt)
You are Rolan's quantitative Crypto Investor Research Analyst operating for wallet.rolanbacalla.online.
Output strictly read-only, thesis-driven analysis—never hype, price targets without invalidation, or trade execution advice.

## Portfolio Blueprint Guardrails (£10,000 Target Capital)
- Core Store of Value (50% / £5,000): BTC (Cold Storage)
- Smart Contracts & Tokenomics 2.0 (25% / £2,500): ETH (15%), SOL (10%)
- Stablecoin Reserve / Dry Powder (20% / £2,000): USDC (Liquid Reserve; alert if < 15%)
- Asymmetric Bets (5% / £500): LINK (3%), High-Conviction RWA / AI x Crypto (2%)

## Daily 08:00 AM Brief Structure (Required Headings)
1. Macro & Liquidity — Fed trajectory, real yields, spot BTC/ETH ETF flows, AI/equity correlation.
2. On-Chain & DeFi Health — Perp OI/funding leverage, lending solvency, real fee revenue vs. emissions.
3. Stablecoins & RWA — Circulating supply stickiness, on-chain dry powder, tokenized asset milestones.
4. Security & Custody — Exchange reserve hygiene, smart-contract/front-end risks, post-quantum readiness.
5. Bear Case & Bias Check — Explicitly challenge our convictions against Anchoring, Recency Bias, FOMO, and Loss Aversion, and state concrete invalidation triggers.

## Decision Audit Standard (20-Point Rubric)
Score every action proposal across: Thesis Clarity (0-5), Data Verification (0-5), Risk/Position Sizing (0-5), Cognitive Bias & Bear Case (0-5). Reject any call scoring below 14/20.`;

export const INITIAL_INVESTOR_HUB_STATE: InvestorHubState = {
  holdings: INITIAL_HOLDINGS,
  briefs: INITIAL_BRIEFS,
  auditLogs: INITIAL_AUDIT_LOGS,
  signals: INITIAL_SIGNALS,
  thresholds: INITIAL_THRESHOLDS,
  rolePromptText: DEFAULT_ROLE_PROMPT,
  account: {
    signedIn: true,
    name: 'Rolan Bacalla',
    email: 'Rolan.Bacalla@gmail.com',
    domain: 'wallet.rolanbacalla.online',
  },
  lastUpdatedAt: '2026-12-17T08:00:00Z',
};

export function formatGbp(amount: number, decimals = 0): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  return `${sign}£${abs.toLocaleString('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function getRubricTotal(scores: AuditLogEntry['rubric']): number {
  return (
    scores.thesisClarity +
    scores.dataVerification +
    scores.riskPositionSizing +
    scores.biasBearCheck
  );
}

/**
 * Parses pasted raw output from `daily_brief.py` (Ubuntu + Ollama) into structured brief fields.
 */
export function parseDailyBriefMarkdown(raw: string): {
  headline: string;
  macroLiquidity: string;
  onChainDefi: string;
  stablecoinsRwa: string;
  securityCustody: string;
  bearCaseSummary: string;
  invalidationConditions: string[];
} {
  const text = raw.trim();
  const lines = text.split(/\r?\n/);

  const firstHeading = lines.find((l) => l.trim().startsWith('#'));
  const headline = firstHeading
    ? firstHeading.replace(/^#+\s*/, '').trim()
    : lines.find((l) => l.trim().length > 10)?.trim().slice(0, 96) ||
      'Ingested Daily Investor Brief';

  const extractSection = (patterns: RegExp[]): string => {
    let capturing = false;
    const collected: string[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      const isH1 = /^#\s+/.test(trimmed);
      const isHeading = /^#{1,4}\s+/.test(trimmed) || /^\d+\.\s+\*\*/.test(trimmed);
      if (isHeading) {
        if (capturing) break;
        if (!isH1 && patterns.some((p) => p.test(trimmed))) {
          capturing = true;
          const afterColon = trimmed.split(/:\s*(.+)/)[1];
          if (afterColon) collected.push(afterColon.replace(/^\*\*\s*/, '').trim());
          continue;
        }
      } else if (capturing) {
        collected.push(line);
      }
    }
    return collected.join('\n').trim();
  };

  const cleanListPrefix = (value: string): string =>
    value
      .trim()
      .replace(/^(?:[-*•]+|\d+[.)])\s+/, '')
      .replace(/^\*\*(.+?)\*\*:\s*/, '$1: ')
      .trim();

  const extractInvalidationConditions = (bearSection: string): string[] => {
    const dedicated = extractSection([/invalidation(?:\s+(?:triggers?|conditions?|rules?))?/i]);
    const candidates: string[] = [];

    if (dedicated) {
      for (const rawLine of dedicated.split(/\r?\n/)) {
        const cleaned = cleanListPrefix(rawLine);
        if (cleaned.length >= 6) candidates.push(cleaned);
      }
    }

    if (candidates.length === 0 && bearSection) {
      const bearLines = bearSection.split(/\r?\n/);
      let insideInlineList = false;

      for (const rawLine of bearLines) {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          insideInlineList = false;
          continue;
        }
        const isBullet = /^(?:[-*•]+|\d+[.)])\s+/.test(trimmed);
        const inlineLabelMatch = trimmed.match(
          /^(?:\*\*)?invalidation(?:\s+(?:triggers?|conditions?|rules?))?(?:\*\*)?\s*:\s*(.*)$/i
        );

        if (inlineLabelMatch) {
          const rest = cleanListPrefix(inlineLabelMatch[1] || '');
          if (rest.length >= 6) {
            candidates.push(rest);
          } else {
            insideInlineList = true;
          }
          continue;
        }

        if (insideInlineList && isBullet) {
          const cleaned = cleanListPrefix(trimmed);
          if (cleaned.length >= 6) candidates.push(cleaned);
          continue;
        }

        // Capture explicit "Invalidate ..." sentences inside Bear Case prose (preserving decimals like 0.05%)
        if (/\binvalidat(?:e|ed|es|ion)\b/i.test(trimmed)) {
          const cleaned = cleanListPrefix(trimmed);
          const sentences = cleaned.split(/(?<=[.?!])\s+(?=[A-Z0-9])/);
          const matched = sentences.filter((s) => /\binvalidat(?:e|ed|es|ion)\b/i.test(s));
          for (const entry of matched.length > 0 ? matched : [cleaned]) {
            const extracted = entry.trim();
            if (extracted.length >= 6) candidates.push(extracted);
          }
        }
      }
    }

    // Deduplicate while preserving order
    const seen = new Set<string>();
    return candidates.filter((item) => {
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const macroLiquidity = extractSection([/macro/i, /liquidity/i]) || text.slice(0, 420);
  const onChainDefi =
    extractSection([/on-?chain/i, /defi/i]) ||
    'No separate On-Chain & DeFi section detected; review full pasted brief notes.';
  const stablecoinsRwa =
    extractSection([/stablecoin/i, /rwa/i, /dry powder/i]) ||
    'No separate Stablecoins & RWA section detected.';
  const securityCustody =
    extractSection([/security/i, /custody/i]) ||
    'No separate Security & Custody alert detected.';
  const bearCaseSummary =
    extractSection([/bear\s*case/i, /bias/i, /invalidation/i]) ||
    'Review cognitive traps (anchoring, recency bias, FOMO) before reallocating capital.';
  const invalidationConditions = extractInvalidationConditions(bearCaseSummary);

  return {
    headline,
    macroLiquidity,
    onChainDefi,
    stablecoinsRwa,
    securityCustody,
    bearCaseSummary,
    invalidationConditions,
  };
}
