import { describe, expect, it } from 'vitest';
import {
  INITIAL_ASSETS,
  INITIAL_SETTINGS,
  formatFiat,
  formatFiatPrice,
} from '../data/initialWalletData';
import { parseDailyBriefMarkdown } from '../data/initialInvestorHubData';
import {
  encodeUint256Hex,
  generateQrMatrix,
  simulateSendTransaction,
} from '../engine/simulator';

describe('formatFiat & formatFiatPrice', () => {
  it('converts balances consistently across USD, GBP, and EUR', () => {
    expect(formatFiat(1000, 'USD')).toBe('$1,000.00');
    expect(formatFiat(1000, 'GBP')).toBe('£790.00');
    expect(formatFiat(1000, 'EUR')).toBe('€920.00');
  });

  it('preserves 5 decimal places for micro-cap prices under 1 unit', () => {
    expect(formatFiatPrice(0.24629, 'USD')).toBe('$0.24629');
    expect(formatFiatPrice(0.24629, 'GBP')).toBe('£0.19457');
  });

  it('formats standard asset prices with 2 decimals and locale commas', () => {
    expect(formatFiatPrice(91450, 'USD')).toBe('$91,450.00');
    expect(formatFiatPrice(12.345, 'EUR')).toBe('€11.36');
  });
});

describe('encodeUint256Hex', () => {
  it('encodes 1.5 USDC (6 decimals) to exact 64-char big-endian hex word', () => {
    const word = encodeUint256Hex(1.5, 6);
    expect(word).toHaveLength(64);
    expect(BigInt(`0x${word}`)).toBe(1_500_000n);
  });

  it('clamps non-finite or negative amounts to zero', () => {
    expect(encodeUint256Hex(-5, 18)).toBe('0'.repeat(64));
    expect(encodeUint256Hex(Number.NaN, 18)).toBe('0'.repeat(64));
  });
});

describe('simulateSendTransaction', () => {
  const ethAsset = INITIAL_ASSETS.find((a) => a.id === 'eth-mainnet')!;
  const usdcAsset = INITIAL_ASSETS.find((a) => a.id === 'usdc-mainnet')!;

  it('flags known drainer contracts as critical', () => {
    const res = simulateSendTransaction({
      token: usdcAsset,
      amount: 100,
      recipientInput: '0x0000dEaD8819a2B4C914F7311eC9a2887bA4991F',
      gasSpeed: 'standard',
      mevRelay: 'flashbots',
      settings: INITIAL_SETTINGS,
      todaySpentUsd: 0,
      nonce: 1,
    });
    expect(res.riskLevel).toBe('critical');
    expect(res.checks.some((c) => c.id === 'drainer-check' && c.status === 'fail')).toBe(true);
  });

  it('flags prefix/suffix lookalike poisoning addresses as critical', () => {
    const res = simulateSendTransaction({
      token: usdcAsset,
      amount: 250,
      recipientInput: '0x7a2F000000000000000000000000000000008fE3',
      gasSpeed: 'standard',
      mevRelay: 'flashbots',
      settings: INITIAL_SETTINGS,
      todaySpentUsd: 0,
      nonce: 2,
    });
    expect(res.riskLevel).toBe('critical');
    expect(res.checks.some((c) => c.id === 'poison-check' && c.status === 'fail')).toBe(true);
  });

  it('marks trusted contact transfer within spend limit as safe', () => {
    const res = simulateSendTransaction({
      token: ethAsset,
      amount: 1,
      recipientInput: '0x51C72848c68a965f66FA7a88855F9f7784502a7F',
      gasSpeed: 'standard',
      mevRelay: 'flashbots',
      settings: INITIAL_SETTINGS,
      todaySpentUsd: 0,
      nonce: 3,
    });
    expect(res.riskLevel).toBe('safe');
    expect(res.calldataHex).toBe('0x');
  });

  it('uses dynamic ETH price when calculating gas cost', () => {
    const lowGas = simulateSendTransaction({
      token: usdcAsset,
      amount: 100,
      recipientInput: '0x51C72848c68a965f66FA7a88855F9f7784502a7F',
      gasSpeed: 'standard',
      mevRelay: 'flashbots',
      settings: INITIAL_SETTINGS,
      todaySpentUsd: 0,
      nonce: 4,
      ethPriceUsd: 2000,
    });
    const highGas = simulateSendTransaction({
      token: usdcAsset,
      amount: 100,
      recipientInput: '0x51C72848c68a965f66FA7a88855F9f7784502a7F',
      gasSpeed: 'standard',
      mevRelay: 'flashbots',
      settings: INITIAL_SETTINGS,
      todaySpentUsd: 0,
      nonce: 4,
      ethPriceUsd: 4000,
    });
    expect(highGas.gasCostUsd).toBeGreaterThan(lowGas.gasCostUsd);
    expect(lowGas.calldataHex.startsWith('0xa9059cbb')).toBe(true);
    expect(lowGas.calldataHex.endsWith(encodeUint256Hex(100, 6))).toBe(true);
  });
});

describe('generateQrMatrix', () => {
  it('generates a square QR matrix with quiet zone for EIP-681 payment URIs', () => {
    const matrix = generateQrMatrix(`ethereum:${INITIAL_SETTINGS.walletAddress}@1`);
    expect(matrix.length).toBeGreaterThanOrEqual(25);
    expect(matrix.every((row) => row.length === matrix.length)).toBe(true);
    // Quiet zone border should be all false
    expect(matrix[0].every((cell) => cell === false)).toBe(true);
  });

  it('returns an empty array for empty input', () => {
    expect(generateQrMatrix('')).toEqual([]);
  });
});

describe('parseDailyBriefMarkdown', () => {
  it('extracts headline and sections from formatted markdown', () => {
    const raw = [
      '# Market Check 2026-12-26',
      '## 1. Macro & Liquidity',
      'Fed balance sheet steady.',
      '## 2. On-Chain & DeFi',
      'L2 TVL reached new highs.',
      '## 3. Stablecoins & RWA',
      'T-bill vaults remain liquid.',
      '## 4. Security & Custody',
      'Zero major bridge exploits.',
      '## 5. Bear Case & Bias Check',
      'Watch out for recency bias.',
    ].join('\n');

    const parsed = parseDailyBriefMarkdown(raw);
    expect(parsed.headline).toBe('Market Check 2026-12-26');
    expect(parsed.macroLiquidity).toContain('Fed balance sheet steady.');
    expect(parsed.onChainDefi).toContain('L2 TVL reached new highs.');
    expect(parsed.stablecoinsRwa).toContain('T-bill vaults remain liquid.');
    expect(parsed.securityCustody).toContain('Zero major bridge exploits.');
    expect(parsed.bearCaseSummary).toContain('recency bias');
  });

  it('handles empty or unformatted text gracefully without throwing', () => {
    const empty = parseDailyBriefMarkdown('');
    expect(empty.headline).toBe('Ingested Daily Investor Brief');
    expect(empty.invalidationConditions).toEqual([]);

    const plain = parseDailyBriefMarkdown('Quick plain note about BTC funding rates staying neutral today.');
    expect(plain.macroLiquidity).toContain('Quick plain note');
    expect(plain.onChainDefi).toContain('No separate On-Chain');
    expect(plain.invalidationConditions).toEqual([]);
  });

  it('extracts invalidation triggers from dedicated headings and bear case prose', () => {
    const withHeading = [
      '# Macro Liquidity Brief',
      '## Macro & Liquidity',
      'Real yields stable.',
      '## Bear Case & Bias Check',
      'Watch out for Anchoring.',
      '## Invalidation Triggers',
      '- 5D BTC ETF net outflows exceed $400M.',
      '- 8h perp funding climbs above 0.05%.',
    ].join('\n');

    expect(parseDailyBriefMarkdown(withHeading).invalidationConditions).toEqual([
      '5D BTC ETF net outflows exceed $400M.',
      '8h perp funding climbs above 0.05%.',
    ]);

    const inlineProse = [
      '# Post-FOMC Check',
      '## Bear Case & Bias Check',
      'Watch out for Recency Bias after consecutive green ETF days. Invalidate bullish drift if 5D ETF flows flip below -$350M or 8h perp funding jumps above 0.05%.',
    ].join('\n');

    expect(parseDailyBriefMarkdown(inlineProse).invalidationConditions).toEqual([
      'Invalidate bullish drift if 5D ETF flows flip below -$350M or 8h perp funding jumps above 0.05%.',
    ]);
  });
});
