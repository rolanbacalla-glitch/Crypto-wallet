import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';

const FILTER_TAGS = ['All', 'Macro', 'On-Chain', 'RWA', 'Custody'];

export function DailyBriefsView() {
  const { state, setAddBriefModalOpen, deleteBrief } = useInvestorHub();
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [search, setSearch] = useState('');

  const isSignedOut = !state.account.signedIn;

  const filteredBriefs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.briefs
      .filter((b) => (selectedTag === 'All' ? true : b.focusTags.includes(selectedTag)))
      .filter((b) => {
        if (!q) return true;
        return (
          b.headline.toLowerCase().includes(q) ||
          b.date.toLowerCase().includes(q) ||
          b.sections.macroLiquidity.toLowerCase().includes(q) ||
          b.sections.onChainDefi.toLowerCase().includes(q) ||
          b.sections.stablecoinsRwa.toLowerCase().includes(q) ||
          b.sections.securityCustody.toLowerCase().includes(q) ||
          b.bearCase.bearCaseSummary.toLowerCase().includes(q)
        );
      });
  }, [search, selectedTag, state.briefs]);

  return (
    <div className="space-y-6">
      {/* Filter & Add Brief Action Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 glass-control overflow-x-auto">
          {FILTER_TAGS.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-ring ${
                  active ? 'glass-thumb ink-primary' : 'ink-secondary hover:ink-primary'
                }`}
              >
                {tag}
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
              placeholder="Search briefs or triggers…"
              aria-label="Search daily briefs"
              className="w-full h-10 pl-9 pr-3 glass-control text-sm ink-primary placeholder:ink-muted focus:outline-none focus:border-[#3B82F6]"
            />
          </div>

          <button
            type="button"
            disabled={isSignedOut}
            onClick={() => setAddBriefModalOpen(true)}
            className="h-10 px-4 rounded-xl text-xs font-semibold btn-primary-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-45 focus-ring"
          >
            <Plus className="w-4 h-4" />
            <span>Add / Paste Daily Brief</span>
          </button>
        </div>
      </div>

      {/* Briefs Feed */}
      {filteredBriefs.length === 0 ? (
        <section className="surface-panel px-6 py-14 text-center space-y-3">
          <BookOpen className="w-7 h-7 ink-muted mx-auto" />
          <p className="text-sm font-medium ink-primary">No daily briefs match your filter</p>
          <p className="text-xs ink-secondary max-w-md mx-auto">
            Clear your filter or paste an 08:00 AM summary from <span className="font-mono">daily_brief.py</span>.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTag('All');
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium glass-btn"
          >
            Show all briefs
          </button>
        </section>
      ) : (
        <div className="space-y-6">
          {filteredBriefs.map((brief) => (
            <article key={brief.id} className="surface-panel p-5 md:p-7 space-y-5">
              {/* Unboxed Editorial Metadata Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs ink-secondary">
                    <span className="font-mono tabular-nums font-medium ink-primary">
                      {brief.date}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{brief.source}</span>
                    <span aria-hidden="true">·</span>
                    <span>{brief.regimeNote}</span>
                    <span aria-hidden="true">·</span>
                    <span>{brief.focusTags.join(' / ')}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold ink-primary text-balance">
                    {brief.headline}
                  </h2>
                </div>

                {state.briefs.length > 1 && (
                  <button
                    type="button"
                    disabled={isSignedOut}
                    onClick={() => deleteBrief(brief.id)}
                    aria-label={`Delete brief ${brief.date}`}
                    className="w-11 h-11 rounded-lg glass-btn flex items-center justify-center ink-secondary hover:text-red-700 dark:hover:text-[#EF4444] shrink-0 disabled:opacity-40 focus-ring"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Four Role-Lens Intelligence Pillars */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-blue-700 dark:text-[#3B82F6]">
                    01. Macro & Liquidity
                  </h3>
                  <p className="text-sm ink-strong leading-relaxed whitespace-pre-line">
                    {brief.sections.macroLiquidity}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-emerald-700 dark:text-[#10B981]">
                    02. On-Chain & DeFi Health
                  </h3>
                  <p className="text-sm ink-strong leading-relaxed whitespace-pre-line">
                    {brief.sections.onChainDefi}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-amber-700 dark:text-[#F59E0B]">
                    03. Stablecoins & RWA
                  </h3>
                  <p className="text-sm ink-strong leading-relaxed whitespace-pre-line">
                    {brief.sections.stablecoinsRwa}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-violet-700 dark:text-[#8B5CF6]">
                    04. Security & Custody
                  </h3>
                  <p className="text-sm ink-strong leading-relaxed whitespace-pre-line">
                    {brief.sections.securityCustody}
                  </p>
                </div>
              </div>

              {/* Required Bear Case / Bias Check Callout */}
              <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/[0.05] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-[#EF4444]">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>Bear Case / Cognitive Bias Check</span>
                  </div>
                  <span className="text-xs ink-secondary">
                    Traps monitored: {brief.bearCase.biasesFlagged.join(' · ')}
                  </span>
                </div>

                <p className="text-sm ink-primary leading-relaxed">
                  {brief.bearCase.bearCaseSummary}
                </p>

                {brief.bearCase.invalidationConditions.length > 0 && (
                  <div className="pt-2 border-t border-[#EF4444]/20 space-y-1">
                    <p className="text-xs font-medium text-red-700 dark:text-[#EF4444]">
                      Thesis invalidation conditions
                    </p>
                    <ul className="space-y-1 text-xs ink-secondary">
                      {brief.bearCase.invalidationConditions.map((cond, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-red-700 dark:text-[#EF4444] shrink-0">{idx + 1}.</span>
                          <span className="leading-relaxed">{cond}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
