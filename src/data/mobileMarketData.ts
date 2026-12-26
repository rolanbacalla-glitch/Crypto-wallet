import type { TokenAsset } from '../types/wallet';

export type ChartTimeframe = '1H' | 'D' | 'W' | 'M' | '6M' | 'Y';
export type EarnTimeframe = 'W' | 'M' | '6M' | 'Y';
export type WatchlistSort = 'date_added' | 'value' | 'price_change' | 'popular';

export interface MobileCoinItem {
  id: string;
  symbol: string;
  name: string;
  priceUsd: number;
  change24hPct: number;
  balance: number;
  walletTokenId?: string;
  watchlisted: boolean;
  dateAddedIndex: number;
  popularityRank: number;
  sparkline: number[];
  aprPct?: number;
  thesisSummary?: string;
  candlesByTimeframe: Record<
    ChartTimeframe,
    {
      points: number[];
      volumes: number[];
      lowLabel: string;
      highLabel: string;
      deltaPct: number;
      periodLabel: string;
      timeLabels: [string, string, string];
    }
  >;
}

export interface MobileEarnPosition {
  id: string;
  symbol: string;
  name: string;
  amount: number;
  valueUsd: number;
  aprPct: number;
  startDate: string;
  endDate: string;
  locked: boolean;
  protocol: string;
}

export interface FeaturedEarnOffer {
  id: string;
  symbol: string;
  name: string;
  rateLabel: string;
  termLabel: string;
  aprNumeric: number;
  protocol: string;
  riskTier: 'Core' | 'Balanced' | 'High Yield';
}

function generateSeries(
  basePrice: number,
  deltaPct: number,
  seed: number,
  count = 56
): { points: number[]; volumes: number[] } {
  const startPrice = basePrice / (1 + deltaPct / 100);
  const points: number[] = [];
  const volumes: number[] = [];

  // Deterministic jagged realistic market curve that dips then climbs into finish
  let prev = startPrice;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const wave1 = Math.sin(t * Math.PI * 2.4 + seed) * 0.042;
    const wave2 = Math.cos(t * Math.PI * 6.8 + seed * 1.7) * 0.022;
    const wave3 = Math.sin(t * Math.PI * 15.3 + seed * 2.3) * 0.011;
    // Slight dip around 22% of chart like the Bitcoin mockup, then rally
    const dipShape = -Math.exp(-Math.pow((t - 0.22) / 0.14, 2)) * 0.075;
    const target = startPrice + (basePrice - startPrice) * Math.pow(t, 0.92);
    const value =
      i === count - 1
        ? basePrice
        : Math.max(basePrice * 0.65, target * (1 + wave1 + wave2 + wave3 + dipShape));
    points.push(Number(value.toFixed(basePrice < 1 ? 5 : 2)));

    const moveVol = Math.abs(value - prev) / Math.max(0.0001, basePrice);
    const vol = Math.min(1, 0.18 + moveVol * 16 + Math.abs(Math.sin(i * 1.7 + seed)) * 0.35);
    volumes.push(Number(vol.toFixed(2)));
    prev = value;
  }

  return { points, volumes };
}

function formatAxisPrice(price: number): string {
  if (price < 1) {
    return `$${price.toFixed(5)}`;
  }
  return `$${price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildTimeframeSeries(
  priceUsd: number,
  change24hPct: number,
  seed: number
): MobileCoinItem['candlesByTimeframe'] {
  const specs: Record<
    ChartTimeframe,
    { mult: number; periodLabel: string; labels: [string, string, string] }
  > = {
    '1H': { mult: 0.18, periodLabel: 'past hour', labels: ['10:15', '10:35', '10:55'] },
    D: { mult: 1, periodLabel: 'today', labels: ['12 pm', '6 pm', '12 am'] },
    W: { mult: 2.15, periodLabel: 'this week', labels: ['Mon', 'Wed', 'Fri'] },
    M: { mult: 4.3, periodLabel: 'this month', labels: ['Wk 1', 'Wk 2', 'Wk 4'] },
    '6M': { mult: 7.4, periodLabel: '6 months', labels: ['Jul', 'Sep', 'Nov'] },
    Y: { mult: 12.6, periodLabel: 'this year', labels: ['Q1', 'Q2', 'Q4'] },
  };

  const out = {} as MobileCoinItem['candlesByTimeframe'];
  (Object.keys(specs) as ChartTimeframe[]).forEach((tf, idx) => {
    const spec = specs[tf];
    const deltaPct = Number((change24hPct * spec.mult).toFixed(2));
    const { points, volumes } = generateSeries(priceUsd, deltaPct, seed + idx * 1.37);
    const minVal = Math.min(...points);
    const maxVal = Math.max(...points);
    out[tf] = {
      points,
      volumes,
      lowLabel: formatAxisPrice(minVal),
      highLabel: formatAxisPrice(maxVal),
      deltaPct,
      periodLabel: spec.periodLabel,
      timeLabels: spec.labels,
    };
  });
  return out;
}

export interface LivePriceMap {
  [symbol: string]: {
    usd: number;
    change24hPct: number;
  };
}

export function buildMobileCoins(
  assets: TokenAsset[],
  livePrices?: LivePriceMap
): MobileCoinItem[] {
  const ethAsset = assets.find((a) => a.symbol === 'ETH' && a.network === 'ethereum');
  const wbtcAsset = assets.find((a) => a.symbol === 'WBTC');
  const usdcAsset = assets.find((a) => a.symbol === 'USDC' && a.network === 'ethereum');
  const rethAsset = assets.find((a) => a.symbol === 'rETH');
  const arbAsset = assets.find((a) => a.symbol === 'ARB');
  const uniAsset = assets.find((a) => a.symbol === 'UNI');

  const rawList: Array<{
    id: string;
    symbol: string;
    name: string;
    priceUsd: number;
    change24hPct: number;
    balance: number;
    walletTokenId?: string;
    watchlisted: boolean;
    dateAddedIndex: number;
    popularityRank: number;
    seed: number;
    aprPct?: number;
    thesisSummary?: string;
  }> = [
    {
      id: 'coin-trx',
      symbol: 'TRX',
      name: 'Tron',
      priceUsd: 0.24629,
      change24hPct: 0.58,
      balance: 2840,
      watchlisted: true,
      dateAddedIndex: 1,
      popularityRank: 5,
      seed: 1.2,
      aprPct: 4.5,
      thesisSummary: 'High-throughput stablecoin settlement rail monitored for USDT flow velocity.',
    },
    {
      id: 'coin-eth',
      symbol: 'ETH',
      name: 'Ethereum',
      priceUsd: ethAsset?.priceUsd ?? 3240.0,
      change24hPct: ethAsset?.change24hPct ?? 4.88,
      balance: ethAsset?.balance ?? 18.45,
      walletTokenId: ethAsset?.id,
      watchlisted: true,
      dateAddedIndex: 2,
      popularityRank: 2,
      seed: 2.7,
      aprPct: 5.98,
      thesisSummary: 'Neutral settlement layer for institutional RWA tokenization and L2 rollup blobs.',
    },
    {
      id: 'coin-dot',
      symbol: 'DOT',
      name: 'Polkadot',
      priceUsd: 6.09,
      change24hPct: 2.72,
      balance: 145,
      watchlisted: true,
      dateAddedIndex: 3,
      popularityRank: 7,
      seed: 4.1,
      aprPct: 11.4,
      thesisSummary: 'Interoperable parachain security layer tracked on secondary research watchlist.',
    },
    {
      id: 'coin-btc',
      symbol: 'BTC',
      name: 'Bitcoin',
      priceUsd: wbtcAsset?.priceUsd ?? 91450.0,
      change24hPct: 5.77,
      balance: wbtcAsset?.balance ?? 0.32,
      walletTokenId: wbtcAsset?.id,
      watchlisted: true,
      dateAddedIndex: 4,
      popularityRank: 1,
      seed: 0.65,
      aprPct: 0.4,
      thesisSummary: 'Core Store of Value anchor kept in cold storage (50% target blueprint weight).',
    },
    {
      id: 'coin-sol',
      symbol: 'SOL',
      name: 'Solana',
      priceUsd: 214.85,
      change24hPct: 3.92,
      balance: 18.5,
      watchlisted: true,
      dateAddedIndex: 5,
      popularityRank: 3,
      seed: 5.4,
      aprPct: 6.8,
      thesisSummary: 'High-throughput consumer execution layer winning low-latency DEX orderflow.',
    },
    {
      id: 'coin-usdc',
      symbol: 'USDC',
      name: 'USD Coin',
      priceUsd: usdcAsset?.priceUsd ?? 1.0,
      change24hPct: 0.01,
      balance: usdcAsset?.balance ?? 24850,
      walletTokenId: usdcAsset?.id,
      watchlisted: false,
      dateAddedIndex: 6,
      popularityRank: 4,
      seed: 6.2,
      aprPct: 4.2,
      thesisSummary: 'Regulated dry-powder liquidity reserve kept at >=15% target buffer.',
    },
    {
      id: 'coin-link',
      symbol: 'LINK',
      name: 'Chainlink',
      priceUsd: 23.4,
      change24hPct: 6.14,
      balance: 85,
      watchlisted: false,
      dateAddedIndex: 7,
      popularityRank: 6,
      seed: 7.1,
      aprPct: 4.75,
      thesisSummary: 'Cross-chain CCIP & Proof-of-Reserve standard inside asymmetric 5% sleeve.',
    },
    {
      id: 'coin-reth',
      symbol: 'rETH',
      name: 'Rocket Pool ETH',
      priceUsd: rethAsset?.priceUsd ?? 3588.5,
      change24hPct: rethAsset?.change24hPct ?? 2.91,
      balance: rethAsset?.balance ?? 4.6,
      walletTokenId: rethAsset?.id,
      watchlisted: false,
      dateAddedIndex: 8,
      popularityRank: 8,
      seed: 8.3,
      aprPct: 3.4,
      thesisSummary: 'Decentralized liquid staking receipt earning protocol-native ETH yield.',
    },
    {
      id: 'coin-arb',
      symbol: 'ARB',
      name: 'Arbitrum',
      priceUsd: arbAsset?.priceUsd ?? 1.08,
      change24hPct: arbAsset?.change24hPct ?? -1.65,
      balance: arbAsset?.balance ?? 6200,
      walletTokenId: arbAsset?.id,
      watchlisted: false,
      dateAddedIndex: 9,
      popularityRank: 9,
      seed: 9.2,
      aprPct: 2.1,
      thesisSummary: 'Leading Optimistic Rollup liquidity ecosystem on Ethereum L2.',
    },
    {
      id: 'coin-uni',
      symbol: 'UNI',
      name: 'Uniswap',
      priceUsd: uniAsset?.priceUsd ?? 11.45,
      change24hPct: uniAsset?.change24hPct ?? 4.18,
      balance: uniAsset?.balance ?? 410,
      walletTokenId: uniAsset?.id,
      watchlisted: false,
      dateAddedIndex: 10,
      popularityRank: 10,
      seed: 10.5,
      aprPct: 1.9,
      thesisSummary: 'Core decentralized spot liquidity router with fee-switch optionality.',
    },
  ];

  return rawList.map((item) => {
    const live = livePrices?.[item.symbol];
    const resolvedPrice =
      live && Number.isFinite(live.usd) && live.usd > 0 ? live.usd : item.priceUsd;
    const resolvedChange =
      live && Number.isFinite(live.change24hPct) ? live.change24hPct : item.change24hPct;
    const candlesByTimeframe = buildTimeframeSeries(resolvedPrice, resolvedChange, item.seed);
    const full = candlesByTimeframe.D.points;
    // Downsample to 20 points for crisp row sparkline
    const sparkline: number[] = [];
    for (let i = 0; i < 20; i++) {
      const idx = Math.min(full.length - 1, Math.round((i / 19) * (full.length - 1)));
      sparkline.push(full[idx]);
    }
    return {
      ...item,
      priceUsd: resolvedPrice,
      change24hPct: resolvedChange,
      sparkline,
      candlesByTimeframe,
    };
  });
}

export const MOBILE_EARN_POSITIONS: MobileEarnPosition[] = [
  {
    id: 'earn-eth',
    symbol: 'ETH',
    name: 'Ethereum',
    amount: 3.6465,
    valueUsd: 11814.66,
    aprPct: 5.98,
    startDate: '08/24/2026',
    endDate: '09/24/2026',
    locked: true,
    protocol: 'Rocket Pool Staking',
  },
  {
    id: 'earn-usdt',
    symbol: 'USDT',
    name: 'Tether',
    amount: 2969.69,
    valueUsd: 2969.69,
    aprPct: 4.15,
    startDate: '02/15/2026',
    endDate: '02/15/2027',
    locked: true,
    protocol: 'Aave V3 Reserve',
  },
  {
    id: 'earn-bnb',
    symbol: 'BNB',
    name: 'Binance Coin',
    amount: 6.1853,
    valueUsd: 3822.51,
    aprPct: 3.1,
    startDate: '07/22/2026',
    endDate: '10/22/2026',
    locked: true,
    protocol: 'Validator Vault',
  },
  {
    id: 'earn-usdc',
    symbol: 'USDC',
    name: 'USD Coin',
    amount: 2000.0,
    valueUsd: 2000.0,
    aprPct: 4.65,
    startDate: '11/01/2026',
    endDate: 'Flexible',
    locked: false,
    protocol: 'Dry Powder Treasury',
  },
];

export const FEATURED_EARN_OFFERS: FeaturedEarnOffer[] = [
  {
    id: 'feat-matic',
    symbol: 'MATIC',
    name: 'Polygon',
    rateLabel: '15.23% / yr',
    termLabel: '30 d · locked',
    aprNumeric: 15.23,
    protocol: 'PoS Staking',
    riskTier: 'Balanced',
  },
  {
    id: 'feat-trx',
    symbol: 'TRX',
    name: 'Tron',
    rateLabel: '15.0% / yr',
    termLabel: '90 d · locked',
    aprNumeric: 15.0,
    protocol: 'SR Governance',
    riskTier: 'High Yield',
  },
  {
    id: 'feat-sol',
    symbol: 'SOL',
    name: 'Solana',
    rateLabel: '7.45% / yr',
    termLabel: 'Flexible · native',
    aprNumeric: 7.45,
    protocol: 'Native Delegation',
    riskTier: 'Core',
  },
  {
    id: 'feat-usdc',
    symbol: 'USDC',
    name: 'Tether / USDC',
    rateLabel: '5.10% / yr',
    termLabel: 'T-Bill RWA',
    aprNumeric: 5.1,
    protocol: 'Tokenized Treasury',
    riskTier: 'Core',
  },
];

export const EARN_BAR_SERIES: Record<
  EarnTimeframe,
  {
    bars: Array<{ pct: number; projected?: boolean; label: string }>;
    monthlyGainUsd: number;
    monthlyGainPct: number;
    caption: string;
  }
> = {
  W: {
    bars: [
      { pct: 26, label: 'M' },
      { pct: 32, label: 'T' },
      { pct: 35, label: 'W' },
      { pct: 42, label: 'T' },
      { pct: 49, label: 'F' },
      { pct: 55, label: 'S' },
      { pct: 61, label: 'S' },
      { pct: 67, label: 'M' },
      { pct: 74, projected: true, label: 'T' },
      { pct: 80, projected: true, label: 'W' },
    ],
    monthlyGainUsd: 384.2,
    monthlyGainPct: 3.1,
    caption: 'per week',
  },
  M: {
    bars: [
      { pct: 24, label: '1' },
      { pct: 28, label: '2' },
      { pct: 34, label: '3' },
      { pct: 38, label: '4' },
      { pct: 46, label: '5' },
      { pct: 54, label: '6' },
      { pct: 63, label: '7' },
      { pct: 72, label: '8' },
      { pct: 80, projected: true, label: '9' },
      { pct: 86, projected: true, label: '10' },
    ],
    monthlyGainUsd: 1534.6,
    monthlyGainPct: 14.6,
    caption: 'per month',
  },
  '6M': {
    bars: [
      { pct: 22, label: 'Jul' },
      { pct: 27, label: 'Aug' },
      { pct: 33, label: 'Sep' },
      { pct: 39, label: 'Oct' },
      { pct: 45, label: 'Nov' },
      { pct: 56, label: 'Dec' },
      { pct: 64, label: 'Jan' },
      { pct: 75, label: 'Feb' },
      { pct: 84, projected: true, label: 'Mar' },
      { pct: 91, projected: true, label: 'Apr' },
    ],
    monthlyGainUsd: 6820.4,
    monthlyGainPct: 24.8,
    caption: 'per 6 months',
  },
  Y: {
    bars: [
      { pct: 20, label: 'J' },
      { pct: 24, label: 'F' },
      { pct: 30, label: 'M' },
      { pct: 34, label: 'A' },
      { pct: 40, label: 'M' },
      { pct: 48, label: 'J' },
      { pct: 58, label: 'J' },
      { pct: 68, label: 'A' },
      { pct: 82, projected: true, label: 'S' },
      { pct: 92, projected: true, label: 'O' },
    ],
    monthlyGainUsd: 18415.2,
    monthlyGainPct: 89.4,
    caption: 'per year (est.)',
  },
};
