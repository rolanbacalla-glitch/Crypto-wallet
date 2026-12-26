import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronUp, Edit3, RotateCcw, ShieldAlert } from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { BUCKET_META, formatGbp } from '../../data/initialInvestorHubData';
import type { BucketId, InvestorHolding } from '../../types/investorHub';
import { ConfirmButton } from '../ConfirmButton';
import { CryptoBrandIcon } from '../CryptoBrandIcon';

const HOLDING_SLICE_COLORS: Record<string, string> = {
  BTC: '#F7931A',
  ETH: '#627EEA',
  SOL: '#14F195',
  USDC: '#2775CA',
  LINK: '#375BD2',
  OTHER: '#7C3AED',
};

export function PortfolioThesisView() {
  const {
    state,
    totalCapitalGbp,
    bucketSummaries,
    activeAlerts,
    updateHolding,
    resetToBaseline,
  } = useInvestorHub();

  const [chartMode, setChartMode] = useState<'bucket' | 'holding'>('bucket');
  const [hoveredSliceId, setHoveredSliceId] = useState<string | null>(null);
  const [expandedHoldingId, setExpandedHoldingId] = useState<string>('hold-btc');
  const [amountDrafts, setAmountDrafts] = useState<Record<string, string>>({});

  const dryPowderBucket = bucketSummaries.find((b) => b.bucketId === 'stablecoin_reserve');
  const isSignedOut = !state.account.signedIn;

  // Compute SVG donut arc segments (stroke-dasharray on r=68, C = 427.256)
  const donutSegments = useMemo(() => {
    const radius = 68;
    const circumference = 2 * Math.PI * radius;
    const rawItems =
      chartMode === 'bucket'
        ? bucketSummaries.map((b) => ({
            id: b.bucketId,
            label: b.shortLabel,
            sublabel: `${b.targetPct}% target`,
            valueGbp: b.actualGbp,
            pct: b.actualPct,
            color: b.colorHex,
          }))
        : state.holdings.map((h) => ({
            id: h.id,
            label: h.symbol,
            sublabel: h.name,
            valueGbp: Math.max(0, h.gbpAmount),
            pct: totalCapitalGbp > 0 ? (Math.max(0, h.gbpAmount) / totalCapitalGbp) * 100 : 0,
            color: HOLDING_SLICE_COLORS[h.symbol] || BUCKET_META[h.bucketId].colorHex,
          }));

    let cumulativeLength = 0;
    return rawItems.map((item) => {
      const fraction = totalCapitalGbp > 0 ? item.valueGbp / totalCapitalGbp : 0;
      const segLength = fraction * circumference;
      const offset = -cumulativeLength;
      cumulativeLength += segLength;
      return {
        ...item,
        circumference,
        segLength,
        offset,
      };
    });
  }, [bucketSummaries, chartMode, state.holdings, totalCapitalGbp]);

  const activeSlice =
    donutSegments.find((s) => s.id === hoveredSliceId) || donutSegments[0] || null;

  const handleAmountChange = (holding: InvestorHolding, rawVal: string) => {
    if (isSignedOut) return;
    setAmountDrafts((prev) => ({ ...prev, [holding.id]: rawVal }));
    if (rawVal.trim() === '') return;
    const numeric = Number(rawVal);
    if (!Number.isFinite(numeric)) return;
    updateHolding(holding.id, { gbpAmount: Math.max(0, Math.round(numeric)) });
  };

  const handleAmountBlur = (holding: InvestorHolding) => {
    setAmountDrafts((prev) => {
      const raw = prev[holding.id];
      const next = { ...prev };
      delete next[holding.id];
      if (raw !== undefined && raw.trim() !== '') {
        const numeric = Number(raw);
        if (Number.isFinite(numeric)) {
          updateHolding(holding.id, { gbpAmount: Math.max(0, Math.round(numeric)) });
        }
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Live Threshold Alerts (only rendered when triggered) */}
      {activeAlerts.length > 0 && (
        <section className="space-y-2.5" aria-label="Portfolio threshold alerts">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`surface-panel px-4 py-3 flex items-start gap-3 ${
                alert.severity === 'danger'
                  ? 'border-[#EF4444]/40 bg-[#EF4444]/[0.06]'
                  : 'border-[#F59E0B]/40 bg-[#F59E0B]/[0.06]'
              }`}
            >
              {alert.severity === 'danger' ? (
                <ShieldAlert className="w-4 h-4 text-red-700 dark:text-[#EF4444] mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-[#F59E0B] mt-0.5 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold ink-primary">{alert.title}</p>
                <p className="text-xs ink-secondary mt-0.5 leading-relaxed">{alert.detail}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Top Hero: Total Capital + Interactive Allocation Donut + Target Drift */}
      <section className="surface-panel p-5 md:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* Left: Donut Chart + Interactive Legend */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6">
            <div className="relative w-44 h-44 shrink-0">
              <svg
                viewBox="0 0 180 180"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label="Live portfolio allocation chart"
              >
                <circle
                  cx="90"
                  cy="90"
                  r="68"
                  fill="none"
                  stroke="var(--bg-bar-track)"
                  strokeWidth="18"
                />
                {donutSegments.map((seg) => {
                  const isFocused = hoveredSliceId === seg.id;
                  return (
                    <circle
                      key={seg.id}
                      cx="90"
                      cy="90"
                      r="68"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isFocused ? 22 : 18}
                      strokeDasharray={`${Math.max(0, seg.segLength - 1.5)} ${seg.circumference}`}
                      strokeDashoffset={seg.offset}
                      strokeLinecap="butt"
                      onMouseEnter={() => setHoveredSliceId(seg.id)}
                      onMouseLeave={() => setHoveredSliceId(null)}
                      className="transition-all duration-200 cursor-pointer"
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                <span className="text-[11px] ink-secondary truncate max-w-[104px]">
                  {hoveredSliceId && activeSlice ? activeSlice.label : 'Target capital'}
                </span>
                <span className="font-mono tabular-nums text-lg font-bold ink-primary mt-0.5">
                  {hoveredSliceId && activeSlice
                    ? formatGbp(activeSlice.valueGbp)
                    : formatGbp(totalCapitalGbp)}
                </span>
                <span className="font-mono tabular-nums text-[11px] ink-muted">
                  {hoveredSliceId && activeSlice
                    ? `${activeSlice.pct.toFixed(1)}%`
                    : `${state.holdings.length} sleeves`}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium ink-secondary">Allocation view</span>
                <div className="inline-flex items-center gap-1 p-0.5 glass-control">
                  <button
                    type="button"
                    onClick={() => {
                      setChartMode('bucket');
                      setHoveredSliceId(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      chartMode === 'bucket'
                        ? 'glass-thumb ink-primary'
                        : 'ink-secondary hover:ink-primary'
                    }`}
                  >
                    Buckets
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChartMode('holding');
                      setHoveredSliceId(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      chartMode === 'holding'
                        ? 'glass-thumb ink-primary'
                        : 'ink-secondary hover:ink-primary'
                    }`}
                  >
                    Assets
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {donutSegments.map((seg) => (
                  <button
                    key={seg.id}
                    type="button"
                    onMouseEnter={() => setHoveredSliceId(seg.id)}
                    onMouseLeave={() => setHoveredSliceId(null)}
                    onClick={() =>
                      setHoveredSliceId((prev) => (prev === seg.id ? null : seg.id))
                    }
                    className="w-full flex items-center justify-between gap-2 text-xs py-1 px-1.5 rounded-md row-hover transition-colors text-left"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="ink-primary font-medium truncate">{seg.label}</span>
                    </span>
                    <span className="font-mono tabular-nums ink-secondary shrink-0">
                      {formatGbp(seg.valueGbp)} · {seg.pct.toFixed(1)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Capital Summary + Bucket Drift Comparison */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs ink-secondary">
                  Read-only target capital allocation · Starter £10,000 Blueprint
                </p>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-1">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold font-mono tabular-nums ink-primary">
                    {formatGbp(totalCapitalGbp)}
                  </h2>
                  <span className="text-xs font-mono tabular-nums ink-secondary">
                    Dry powder {dryPowderBucket ? `${dryPowderBucket.actualPct.toFixed(1)}%` : '0%'} (
                    {formatGbp(dryPowderBucket?.actualGbp || 0)})
                  </span>
                </div>
              </div>

              <ConfirmButton
                label="Reset £10k baseline"
                confirmLabel="Confirm reset"
                onConfirm={() => {
                  setAmountDrafts({});
                  resetToBaseline();
                }}
                disabled={isSignedOut}
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                className="px-3.5 py-2 rounded-xl text-xs font-medium glass-btn inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-ring"
              />
            </div>

            {/* Live Stacked Capital Bar */}
            <div className="space-y-2">
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-bar-track">
                {bucketSummaries.map((b) => (
                  <div
                    key={b.bucketId}
                    style={{
                      width: `${Math.max(0, b.actualPct)}%`,
                      backgroundColor: b.colorHex,
                    }}
                    className="h-full transition-all duration-300"
                    title={`${b.label}: ${b.actualPct.toFixed(1)}%`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {bucketSummaries.map((b) => {
                  const driftSign = b.driftPct > 0.05 ? '+' : '';
                  const isFlagged =
                    b.bucketId === 'stablecoin_reserve' &&
                    b.actualPct < state.thresholds.minStablecoinPct;
                  return (
                    <div key={b.bucketId} className="glass-recessed p-3 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-sm shrink-0"
                          style={{ backgroundColor: b.colorHex }}
                        />
                        <span className="text-[11px] font-medium ink-secondary truncate">
                          {b.shortLabel}
                        </span>
                      </div>
                      <p className="font-mono tabular-nums text-sm font-semibold ink-primary">
                        {b.actualPct.toFixed(1)}%{' '}
                        <span className="text-[11px] font-normal ink-muted">
                          / {b.targetPct}%
                        </span>
                      </p>
                      <p
                        className={`font-mono tabular-nums text-[11px] ${
                          isFlagged
                            ? 'text-red-700 dark:text-[#EF4444] font-medium'
                            : Math.abs(b.driftPct) >= 5
                              ? 'text-amber-700 dark:text-[#F59E0B]'
                              : 'ink-muted'
                        }`}
                      >
                        {driftSign}
                        {b.driftPct.toFixed(1)}% drift
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editable Holdings, Target Weights & Thesis Board */}
      <section className="surface-panel overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold ink-primary">
              Holdings, capital weights & thesis board
            </h3>
            <p className="text-xs ink-secondary mt-0.5">
              Adjust pound (£) allocations to test live weights, or expand any sleeve to edit its thesis and invalidation trigger.
            </p>
          </div>
          <span className="text-xs ink-muted">
            {isSignedOut ? 'Read-only preview (signed out)' : 'Auto-saved locally'}
          </span>
        </div>

        <div className="divide-y divide-hairline">
          {state.holdings.map((holding) => {
            const bucket = BUCKET_META[holding.bucketId];
            const sharePct =
              totalCapitalGbp > 0 ? (Math.max(0, holding.gbpAmount) / totalCapitalGbp) * 100 : 0;
            const isExpanded = expandedHoldingId === holding.id;

            return (
              <div key={holding.id} className="transition-colors">
                <div className="px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 row-hover">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <CryptoBrandIcon symbol={holding.symbol} size={40} shape="circle" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold ink-primary">{holding.name}</span>
                        <span className="text-xs ink-muted">·</span>
                        <span className="text-xs ink-secondary">{holding.custodyNote}</span>
                        <span className="text-xs ink-muted">·</span>
                        <span
                          className="text-xs font-medium"
                          style={{ color: bucket.colorHex }}
                        >
                          {bucket.shortLabel}
                        </span>
                      </div>
                      <p className="text-xs ink-secondary line-clamp-2 leading-relaxed">
                        {holding.thesis}
                      </p>
                      <p className="text-[11px] ink-muted">
                        Horizon: <span className="ink-strong">{holding.targetHorizon}</span>
                      </p>
                    </div>
                  </div>

                  {/* Direct £ Allocation Editor + Thesis Expand Toggle */}
                  <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                    <div className="flex items-center gap-2">
                      <label htmlFor={`gbp-${holding.id}`} className="sr-only">
                        {holding.symbol} allocation in GBP
                      </label>
                      <div className="flex items-center h-10 px-3 rounded-lg bg-input-well focus-within:border-[#3B82F6]">
                        <span className="font-mono text-sm ink-secondary mr-1">£</span>
                        <input
                          id={`gbp-${holding.id}`}
                          type="number"
                          min={0}
                          step={50}
                          disabled={isSignedOut}
                          value={
                            amountDrafts[holding.id] !== undefined
                              ? amountDrafts[holding.id]
                              : holding.gbpAmount
                          }
                          onChange={(e) => handleAmountChange(holding, e.target.value)}
                          onBlur={() => handleAmountBlur(holding)}
                          className="w-24 bg-transparent font-mono tabular-nums text-sm font-semibold ink-primary text-right focus:outline-none disabled:opacity-60"
                        />
                      </div>
                      <div className="w-14 text-right font-mono tabular-nums">
                        <p className="text-sm font-semibold ink-primary">{sharePct.toFixed(1)}%</p>
                        <p className="text-[11px] ink-muted">share</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedHoldingId((prev) => (prev === holding.id ? '' : holding.id))
                      }
                      aria-expanded={isExpanded}
                      className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium glass-btn inline-flex items-center gap-1.5 whitespace-nowrap focus-ring"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Thesis</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expandable Editable Thesis, Horizon & Invalidation Trigger */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1">
                    <div className="glass-recessed p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-6 space-y-1.5">
                        <label
                          htmlFor={`thesis-${holding.id}`}
                          className="block text-xs font-medium ink-secondary"
                        >
                          Investment thesis
                        </label>
                        <textarea
                          id={`thesis-${holding.id}`}
                          rows={3}
                          disabled={isSignedOut}
                          value={holding.thesis}
                          onChange={(e) => updateHolding(holding.id, { thesis: e.target.value })}
                          className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary leading-relaxed focus:outline-none focus:border-[#3B82F6] disabled:opacity-60"
                        />
                      </div>

                      <div className="md:col-span-6 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label
                              htmlFor={`horizon-${holding.id}`}
                              className="block text-xs font-medium ink-secondary"
                            >
                              Target horizon
                            </label>
                            <input
                              id={`horizon-${holding.id}`}
                              type="text"
                              disabled={isSignedOut}
                              value={holding.targetHorizon}
                              onChange={(e) =>
                                updateHolding(holding.id, { targetHorizon: e.target.value })
                              }
                              className="w-full h-9 px-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#3B82F6] disabled:opacity-60"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label
                              htmlFor={`bucket-${holding.id}`}
                              className="block text-xs font-medium ink-secondary"
                            >
                              Strategy bucket
                            </label>
                            <select
                              id={`bucket-${holding.id}`}
                              disabled={isSignedOut}
                              value={holding.bucketId}
                              onChange={(e) =>
                                updateHolding(holding.id, {
                                  bucketId: e.target.value as BucketId,
                                })
                              }
                              className="w-full h-9 px-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none disabled:opacity-60"
                            >
                              <option value="core_sov">Core Store of Value (50%)</option>
                              <option value="smart_contracts">Smart Contracts 2.0 (25%)</option>
                              <option value="stablecoin_reserve">Stablecoin Reserve (20%)</option>
                              <option value="asymmetric_bets">Asymmetric Bets (5%)</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor={`invalidation-${holding.id}`}
                            className="block text-xs font-medium text-red-700 dark:text-[#EF4444]"
                          >
                            Invalidation trigger (“What proves this thesis wrong?”)
                          </label>
                          <textarea
                            id={`invalidation-${holding.id}`}
                            rows={2}
                            disabled={isSignedOut}
                            value={holding.invalidationTrigger}
                            onChange={(e) =>
                              updateHolding(holding.id, { invalidationTrigger: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary leading-relaxed focus:outline-none focus:border-[#EF4444] disabled:opacity-60"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-12 flex items-center justify-between text-[11px] ink-muted pt-1 border-t border-hairline">
                        <span>Last edited {new Date(holding.updatedAt).toLocaleString()}</span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-[#10B981]">
                          <Check className="w-3 h-3" />
                          Saved to browser storage
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
