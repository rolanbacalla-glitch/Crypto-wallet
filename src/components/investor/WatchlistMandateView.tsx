import React from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  FileJson,
  FileText,
  Sliders,
  Terminal,
} from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { ConfirmButton } from '../ConfirmButton';

export function WatchlistMandateView() {
  const {
    state,
    bucketSummaries,
    toggleSignalChecked,
    updateSignalReading,
    updateThresholds,
    setMandateDrawerOpen,
    exportJsonBackup,
    exportMarkdownBackup,
    resetToBaseline,
  } = useInvestorHub();

  const isSignedOut = !state.account.signedIn;
  const checkedCount = state.signals.filter((s) => s.checkedToday).length;

  const stableBucket = bucketSummaries.find((b) => b.bucketId === 'stablecoin_reserve');
  const btcBucket = bucketSummaries.find((b) => b.bucketId === 'core_sov');
  const stablePct = stableBucket?.actualPct ?? 0;
  const btcDriftAbs = Math.abs(btcBucket?.driftPct ?? 0);

  return (
    <div className="space-y-6">
      {/* Daily Signals Checklist */}
      <section className="surface-panel overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold ink-primary">
              Daily research signals checklist
            </h3>
            <p className="text-xs ink-secondary mt-0.5">
              Verify macro, derivatives, stablecoin, and custody telemetry before updating portfolio weights.
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs font-medium text-emerald-700 dark:text-[#10B981]">
            {checkedCount} / {state.signals.length} checked today
          </span>
        </div>

        <div className="divide-y divide-hairline">
          {state.signals.map((sig) => (
            <div
              key={sig.id}
              className="px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 row-hover transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={sig.checkedToday}
                  aria-label={`Mark ${sig.label} as checked`}
                  disabled={isSignedOut}
                  onClick={() => toggleSignalChecked(sig.id)}
                  className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors focus-ring disabled:opacity-50 ${
                    sig.checkedToday
                      ? 'bg-[#10B981] border-[#10B981] text-white'
                      : 'bg-input-well border-hairline hover:border-[#3B82F6]'
                  }`}
                >
                  {sig.checkedToday && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </button>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      className={`text-sm font-medium ${
                        sig.checkedToday ? 'ink-primary' : 'ink-strong'
                      }`}
                    >
                      {sig.label}
                    </span>
                    <span className="text-xs ink-muted">·</span>
                    <span className="text-xs ink-secondary">{sig.category}</span>
                    <span className="text-xs ink-muted">·</span>
                    <span className="font-mono text-[11px] ink-muted">{sig.cadence}</span>
                  </div>
                  <p className="text-xs ink-secondary leading-relaxed">{sig.targetFocus}</p>
                </div>
              </div>

              <div className="w-full lg:w-72 shrink-0 space-y-1">
                <label htmlFor={`sig-reading-${sig.id}`} className="sr-only">
                  Latest reading for {sig.label}
                </label>
                <input
                  id={`sig-reading-${sig.id}`}
                  type="text"
                  disabled={isSignedOut}
                  value={sig.currentReading}
                  onChange={(e) => updateSignalReading(sig.id, e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-input-well font-mono text-xs ink-primary focus:outline-none focus:border-[#3B82F6] disabled:opacity-60"
                />
                {sig.lastCheckedAt && (
                  <p className="text-[11px] ink-muted text-right font-mono">
                    Checked {new Date(sig.lastCheckedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editable Threshold Alerts + Role Mandate Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 surface-panel divide-y divide-hairline">
          <div className="px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold ink-primary">
                Automated portfolio & risk thresholds
              </h3>
              <p className="text-xs ink-secondary mt-0.5">
                Live guardrails evaluated against your Portfolio Board and Audit Journal.
              </p>
            </div>
            <Sliders className="w-4 h-4 ink-muted shrink-0" />
          </div>

          {/* Rule 1: Stablecoin Floor */}
          <div className="px-5 py-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium ink-primary">
                  Flag if stablecoin reserve drops below
                </p>
                <p className="text-xs ink-secondary">
                  Current dry powder: <span className="font-mono tabular-nums font-medium">{stablePct.toFixed(1)}%</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {stablePct < state.thresholds.minStablecoinPct ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-[#EF4444]">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Flagged</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-[#10B981]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Healthy</span>
                  </span>
                )}
                <span className="font-mono tabular-nums text-sm font-bold text-amber-700 dark:text-[#F59E0B] w-11 text-right">
                  {state.thresholds.minStablecoinPct}%
                </span>
              </div>
            </div>
            <input
              type="range"
              min={5}
              max={35}
              step={1}
              disabled={isSignedOut}
              value={state.thresholds.minStablecoinPct}
              onChange={(e) =>
                updateThresholds({ minStablecoinPct: Number(e.target.value) })
              }
              aria-label="Minimum stablecoin reserve percentage"
              className="w-full accent-[#F59E0B] cursor-pointer disabled:opacity-50"
            />
          </div>

          {/* Rule 2: BTC Allocation Drift */}
          <div className="px-5 py-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium ink-primary">
                  Flag if Core BTC bucket drifts beyond ±
                </p>
                <p className="text-xs ink-secondary">
                  Current BTC drift: <span className="font-mono tabular-nums font-medium">{btcDriftAbs.toFixed(1)}%</span> from 50% target
                </p>
              </div>
              <span className="font-mono tabular-nums text-sm font-bold text-blue-700 dark:text-[#3B82F6]">
                ±{state.thresholds.maxBtcDriftPct}%
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={25}
              step={1}
              disabled={isSignedOut}
              value={state.thresholds.maxBtcDriftPct}
              onChange={(e) =>
                updateThresholds({ maxBtcDriftPct: Number(e.target.value) })
              }
              aria-label="Maximum BTC allocation drift percentage"
              className="w-full accent-[#3B82F6] cursor-pointer disabled:opacity-50"
            />
          </div>

          {/* Rule 3: Minimum 20-Point Audit Bar */}
          <div className="px-5 py-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium ink-primary">
                  Minimum 20-point decision audit pass score
                </p>
                <p className="text-xs ink-secondary">
                  Calls scoring below this bar trigger a review reminder in the journal.
                </p>
              </div>
              <span className="font-mono tabular-nums text-sm font-bold text-emerald-700 dark:text-[#10B981]">
                {state.thresholds.minAuditScore} / 20
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={19}
              step={1}
              disabled={isSignedOut}
              value={state.thresholds.minAuditScore}
              onChange={(e) =>
                updateThresholds({ minAuditScore: Number(e.target.value) })
              }
              aria-label="Minimum 20-point audit pass score"
              className="w-full accent-[#10B981] cursor-pointer disabled:opacity-50"
            />
          </div>
        </section>

        {/* Role Mandate & Backup Panel */}
        <section className="xl:col-span-5 space-y-4">
          <div className="surface-panel p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold ink-primary">
                  Role Mandate (<span className="font-mono">role_prompt.txt</span>)
                </h3>
                <p className="text-xs ink-secondary mt-0.5 leading-relaxed">
                  Inspect, edit, and copy the system prompt used by your local Ubuntu + Ollama research script.
                </p>
              </div>
              <Terminal className="w-4 h-4 text-[#3B82F6] shrink-0 mt-1" />
            </div>

            <div className="glass-recessed p-3 font-mono text-[11px] ink-secondary line-clamp-5 whitespace-pre-line">
              {state.rolePromptText}
            </div>

            <button
              type="button"
              onClick={() => setMandateDrawerOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold btn-primary-white inline-flex items-center justify-center gap-2 focus-ring"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Open Role Mandate Drawer</span>
            </button>
          </div>

          {/* Backup & Baseline Controls */}
          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 ink-secondary" />
              <h3 className="font-display text-sm font-semibold ink-primary">
                Export & local backup
              </h3>
            </div>
            <p className="text-xs ink-secondary leading-relaxed">
              Back up all portfolio theses, daily briefs, audit logs, and your prompt to Drive or GitHub.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={exportJsonBackup}
                className="py-2.5 px-3 rounded-xl text-xs font-medium glass-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-ring"
              >
                <FileJson className="w-3.5 h-3.5 text-[#3B82F6]" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={exportMarkdownBackup}
                className="py-2.5 px-3 rounded-xl text-xs font-medium glass-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-ring"
              >
                <FileText className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Export Markdown</span>
              </button>
            </div>
            <div className="pt-1 flex justify-center">
              <ConfirmButton
                label="Reset Investor Hub to £10,000 baseline"
                confirmLabel="Confirm £10k reset"
                disabled={isSignedOut}
                onConfirm={resetToBaseline}
                className="w-full py-2.5 px-3 rounded-lg text-xs font-medium ink-secondary hover:text-red-700 dark:hover:text-[#EF4444] transition-colors focus-ring"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
