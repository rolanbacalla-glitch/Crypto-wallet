import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, ClipboardCheck, Plus, Search, ShieldAlert, XCircle } from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { COGNITIVE_BIAS_OPTIONS, getRubricTotal } from '../../data/initialInvestorHubData';
import type { AuditEntryStatus, AuditRubricScores } from '../../types/investorHub';

type StatusFilter = 'All' | AuditEntryStatus;

const RUBRIC_FIELDS: Array<{ key: keyof AuditRubricScores; label: string; hint: string }> = [
  { key: 'thesisClarity', label: '1. Thesis Clarity', hint: 'Clear catalyst, asset role & time horizon' },
  { key: 'dataVerification', label: '2. Data & Source Verification', hint: 'On-chain / ETF / macro data checked' },
  { key: 'riskPositionSizing', label: '3. Risk/Reward & Sizing', hint: 'Downside capped, dry powder respected' },
  { key: 'biasBearCheck', label: '4. Cognitive Bias & Bear Case', hint: 'Counter-thesis & invalidation explicit' },
];

export function AuditLogView() {
  const { state, addAuditEntry, updateAuditStatus } = useInvestorHub();
  const [composerOpen, setComposerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [search, setSearch] = useState('');

  // Form State
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [assetAction, setAssetAction] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const [invalidationCondition, setInvalidationCondition] = useState('');
  const [biasChecklist, setBiasChecklist] = useState<string[]>(['Anchoring', 'FOMO']);
  const [rubric, setRubric] = useState<AuditRubricScores>({
    thesisClarity: 4,
    dataVerification: 4,
    riskPositionSizing: 4,
    biasBearCheck: 4,
  });
  const [humanSignOff, setHumanSignOff] = useState(false);
  const [initialStatus, setInitialStatus] = useState<AuditEntryStatus>('Active');

  const isSignedOut = !state.account.signedIn;
  const draftTotal = getRubricTotal(rubric);
  const minBar = state.thresholds.minAuditScore;

  const stats = useMemo(() => {
    const logs = state.auditLogs;
    const total = logs.length;
    const avgScore =
      total > 0
        ? logs.reduce((sum, l) => sum + getRubricTotal(l.rubric), 0) / total
        : 0;
    const activeCount = logs.filter((l) => l.status === 'Active').length;
    const signedCount = logs.filter((l) => l.humanSignOff).length;
    return { total, avgScore, activeCount, signedCount };
  }, [state.auditLogs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.auditLogs
      .filter((entry) => (statusFilter === 'All' ? true : entry.status === statusFilter))
      .filter((entry) => {
        if (!q) return true;
        return (
          entry.assetAction.toLowerCase().includes(q) ||
          entry.hypothesis.toLowerCase().includes(q) ||
          entry.invalidationCondition.toLowerCase().includes(q) ||
          entry.date.includes(q)
        );
      });
  }, [search, state.auditLogs, statusFilter]);

  const toggleBias = (bias: string) => {
    setBiasChecklist((prev) =>
      prev.includes(bias) ? prev.filter((b) => b !== bias) : [...prev, bias]
    );
  };

  const isActiveBlocked =
    initialStatus === 'Active' && (draftTotal < minBar || !humanSignOff);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      isSignedOut ||
      isActiveBlocked ||
      !assetAction.trim() ||
      !hypothesis.trim() ||
      !invalidationCondition.trim()
    ) {
      return;
    }

    addAuditEntry({
      date,
      assetAction: assetAction.trim(),
      hypothesis: hypothesis.trim(),
      invalidationCondition: invalidationCondition.trim(),
      biasChecklist,
      rubric,
      humanSignOff,
      status: initialStatus,
    });

    setAssetAction('');
    setHypothesis('');
    setInvalidationCondition('');
    setHumanSignOff(false);
    setComposerOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* 4-Column Process Audit KPI Strip */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="surface-panel p-4 space-y-1">
          <p className="text-xs ink-secondary">Decisions audited</p>
          <p className="font-mono tabular-nums text-2xl font-bold ink-primary">{stats.total}</p>
        </div>
        <div className="surface-panel p-4 space-y-1">
          <p className="text-xs ink-secondary">Average rubric score</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-[#10B981]">
            {stats.avgScore.toFixed(1)}
            <span className="text-xs font-normal ink-muted"> / 20</span>
          </p>
        </div>
        <div className="surface-panel p-4 space-y-1">
          <p className="text-xs ink-secondary">Active theses</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-blue-700 dark:text-[#3B82F6]">
            {stats.activeCount}
          </p>
        </div>
        <div className="surface-panel p-4 space-y-1">
          <p className="text-xs ink-secondary">Human sign-off rate</p>
          <p className="font-mono tabular-nums text-2xl font-bold ink-primary">
            {stats.total > 0 ? Math.round((stats.signedCount / stats.total) * 100) : 0}%
          </p>
        </div>
      </section>

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 glass-control overflow-x-auto">
          {(['All', 'Active', 'Reviewed', 'Invalidated'] as StatusFilter[]).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-ring ${
                  active ? 'glass-thumb ink-primary' : 'ink-secondary hover:ink-primary'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search decisions or hypotheses…"
              aria-label="Search audit log"
              className="w-full h-10 pl-9 pr-3 glass-control text-sm ink-primary placeholder:ink-muted focus:outline-none focus:border-[#3B82F6]"
            />
          </div>

          <button
            type="button"
            disabled={isSignedOut}
            onClick={() => setComposerOpen((prev) => !prev)}
            className="h-10 px-4 rounded-xl text-xs font-semibold btn-primary-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-45 focus-ring"
          >
            <Plus className="w-4 h-4" />
            <span>{composerOpen ? 'Close entry form' : 'Log audited call'}</span>
          </button>
        </div>
      </div>

      {/* Interactive 20-Point Decision Form */}
      {composerOpen && (
        <form onSubmit={handleSubmit} className="surface-panel p-5 md:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div>
              <h3 className="font-display text-base font-semibold ink-primary">
                20-Point Process Quality Audit
              </h3>
              <p className="text-xs ink-secondary mt-0.5">
                Score your decision across all four pillars before committing capital. Threshold bar: {minBar}/20.
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <span
                className={`text-lg font-bold ${
                  draftTotal >= minBar
                    ? 'text-emerald-700 dark:text-[#10B981]'
                    : 'text-red-700 dark:text-[#EF4444]'
                }`}
              >
                {draftTotal} / 20
              </span>
              <p className="text-[11px] ink-muted">
                {draftTotal >= minBar ? 'Passes process bar' : 'Below minimum bar'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="audit-date" className="block text-xs font-medium ink-secondary">
                Date
              </label>
              <input
                id="audit-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-input-well font-mono text-xs ink-primary focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="md:col-span-6 space-y-1.5">
              <label htmlFor="audit-asset" className="block text-xs font-medium ink-secondary">
                Asset & proposed action
              </label>
              <input
                id="audit-asset"
                type="text"
                required
                value={assetAction}
                onChange={(e) => setAssetAction(e.target.value)}
                placeholder="e.g., Deploy £500 USDC tranche into BTC cold storage"
                className="w-full h-10 px-3 rounded-lg bg-input-well text-sm ink-primary focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="audit-status" className="block text-xs font-medium ink-secondary">
                Initial status
              </label>
              <select
                id="audit-status"
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value as AuditEntryStatus)}
                className="w-full h-10 px-3 rounded-lg bg-input-well text-xs ink-primary focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Invalidated">Invalidated</option>
              </select>
            </div>

            <div className="md:col-span-6 space-y-1.5">
              <label htmlFor="audit-hypothesis" className="block text-xs font-medium ink-secondary">
                Hypothesis & thesis alignment
              </label>
              <textarea
                id="audit-hypothesis"
                required
                rows={3}
                value={hypothesis}
                onChange={(e) => setHypothesis(e.target.value)}
                placeholder="State the measurable reason for this decision…"
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="md:col-span-6 space-y-1.5">
              <label htmlFor="audit-invalidation" className="block text-xs font-medium text-red-700 dark:text-[#EF4444]">
                Invalidation condition (pre-committed exit)
              </label>
              <textarea
                id="audit-invalidation"
                required
                rows={3}
                value={invalidationCondition}
                onChange={(e) => setInvalidationCondition(e.target.value)}
                placeholder="What objective metric proves this thesis wrong?"
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#EF4444]"
              />
            </div>
          </div>

          {/* 4 Rubric Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RUBRIC_FIELDS.map((field) => {
              const score = rubric[field.key];
              return (
                <div key={field.key} className="glass-recessed p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium ink-primary">{field.label}</p>
                      <p className="text-[11px] ink-muted">{field.hint}</p>
                    </div>
                    <span className="font-mono tabular-nums text-sm font-bold ink-primary">
                      {score}/5
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={1}
                    value={score}
                    aria-label={field.label}
                    onChange={(e) =>
                      setRubric((prev) => ({
                        ...prev,
                        [field.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#3B82F6] cursor-pointer"
                  />
                </div>
              );
            })}
          </div>

          {/* Bias Checklist & Human Sign-off */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1 border-t border-hairline">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium ink-secondary">
                Cognitive biases explicitly screened
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COGNITIVE_BIAS_OPTIONS.map((bias) => {
                  const checked = biasChecklist.includes(bias);
                  return (
                    <button
                      key={bias}
                      type="button"
                      onClick={() => toggleBias(bias)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        checked
                          ? 'bg-[#8B5CF6]/15 border-[#8B5CF6]/45 text-[#8B5CF6]'
                          : 'bg-input-well border-hairline ink-secondary'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                      <span>{bias}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-medium ink-primary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={humanSignOff}
                  onChange={(e) => setHumanSignOff(e.target.checked)}
                  className="rounded accent-[#10B981] w-4 h-4"
                />
                <span>Human-in-the-loop sign-off</span>
              </label>

              <button
                type="submit"
                disabled={isSignedOut || isActiveBlocked}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold btn-primary-white whitespace-nowrap disabled:opacity-45 focus-ring"
              >
                Save decision audit
              </button>
            </div>
          </div>
          {isActiveBlocked && (
            <p className="text-xs text-amber-700 dark:text-[#F59E0B]">
              To save as <span className="font-semibold">Active</span>, score at least {minBar}/20 and confirm human sign-off — or switch status to <span className="font-semibold">Reviewed</span>.
            </p>
          )}
        </form>
      )}

      {/* Filterable Audit Table */}
      <section className="surface-panel overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold ink-primary">
              Decision audit ledger
            </h3>
            <p className="text-xs ink-secondary mt-0.5">
              20-point rubric score, invalidation criteria, and status tracking.
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs ink-muted">
            {filteredLogs.length} {filteredLogs.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-2.5">
            <ClipboardCheck className="w-7 h-7 ink-muted mx-auto" />
            <p className="text-sm font-medium ink-primary">No audit entries match this filter</p>
            <p className="text-xs ink-secondary">
              Clear your search filter or log a new 20-point audited call.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline text-[11px] font-medium ink-muted">
                  <th className="py-3 pl-5 pr-3">Date & call</th>
                  <th className="py-3 px-3">Invalidation & biases</th>
                  <th className="py-3 px-3 text-right">Score</th>
                  <th className="py-3 px-3 text-center">Sign-off</th>
                  <th className="py-3 pl-3 pr-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredLogs.map((entry) => {
                  const total = getRubricTotal(entry.rubric);
                  const passes = total >= minBar;
                  return (
                    <tr key={entry.id} className="row-hover transition-colors align-top">
                      <td className="py-4 pl-5 pr-3 min-w-[240px]">
                        <p className="font-mono tabular-nums text-[11px] ink-muted">
                          {entry.date}
                        </p>
                        <p className="text-sm font-semibold ink-primary mt-0.5">
                          {entry.assetAction}
                        </p>
                        <p className="text-xs ink-secondary mt-1 leading-relaxed">
                          {entry.hypothesis}
                        </p>
                      </td>
                      <td className="py-4 px-3 min-w-[240px]">
                        <p className="text-xs ink-strong leading-relaxed">
                          <span className="text-red-700 dark:text-[#EF4444] font-medium">Invalidation: </span>
                          {entry.invalidationCondition}
                        </p>
                        <p className="text-[11px] ink-muted mt-1.5">
                          Biases checked:{' '}
                          {entry.biasChecklist.length > 0
                            ? entry.biasChecklist.join(' · ')
                            : 'None recorded'}
                        </p>
                      </td>
                      <td className="py-4 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <p
                          className={`text-sm font-bold ${
                            passes
                              ? 'text-emerald-700 dark:text-[#10B981]'
                              : 'text-red-700 dark:text-[#EF4444]'
                          }`}
                        >
                          {total} / 20
                        </p>
                        <p className="text-[11px] ink-muted">
                          {entry.rubric.thesisClarity}-{entry.rubric.dataVerification}-
                          {entry.rubric.riskPositionSizing}-{entry.rubric.biasBearCheck}
                        </p>
                      </td>
                      <td className="py-4 px-3 text-center whitespace-nowrap">
                        {entry.humanSignOff ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-[#10B981]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Signed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-[#F59E0B]">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {entry.status === 'Invalidated' && (
                            <XCircle className="w-3.5 h-3.5 text-red-700 dark:text-[#EF4444]" />
                          )}
                          <select
                            aria-label={`Status for ${entry.assetAction}`}
                            disabled={isSignedOut}
                            value={entry.status}
                            onChange={(e) =>
                              updateAuditStatus(entry.id, e.target.value as AuditEntryStatus)
                            }
                            className={`h-8 px-2.5 rounded-lg bg-input-well text-xs font-medium focus:outline-none disabled:opacity-55 ${
                              entry.status === 'Active'
                                ? 'text-blue-700 dark:text-[#3B82F6]'
                                : entry.status === 'Invalidated'
                                  ? 'text-red-700 dark:text-[#EF4444]'
                                  : 'text-emerald-700 dark:text-[#10B981]'
                            }`}
                          >
                            <option value="Active">Active</option>
                            <option value="Reviewed">Reviewed</option>
                            <option value="Invalidated">Invalidated</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
