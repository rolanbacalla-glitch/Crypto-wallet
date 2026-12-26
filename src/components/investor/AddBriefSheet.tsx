import React, { useState } from 'react';
import { ClipboardPaste, Plus, ShieldAlert, Sparkles, X } from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { COGNITIVE_BIAS_OPTIONS, parseDailyBriefMarkdown } from '../../data/initialInvestorHubData';
import { SlideOverSheet } from '../SlideOverSheet';

const FOCUS_TAG_OPTIONS = ['Macro', 'On-Chain', 'RWA', 'Custody'];

const SAMPLE_OLLAMA_BRIEF = `# Post-FOMC Liquidity & Stablecoin Rotation Check
## Macro & Liquidity
US 10Y real yields consolidated near 2.02% while spot BTC ETF flows recorded +$142M net inflows. Correlation with Nasdaq AI leaders cooled slightly during European hours.
## On-Chain & DeFi Health
Major lending utilization sits at 61% with zero bad debt; 8h perp funding cooled to +0.011% across BTC and ETH.
## Stablecoins & RWA
Total stablecoin float expanded +0.4% over 48 hours; tokenized Treasury AUM notched a fresh weekly high.
## Security & Custody
No critical hardware signer advisories today. Keep allowance limits tight and verify browser bookmarks before signing.
## Bear Case & Bias Check
Watch out for Recency Bias after consecutive green ETF days. Invalidate bullish drift if 5D ETF flows flip below -$350M or 8h perp funding jumps above 0.05%.`;

export function AddBriefSheet() {
  const { addBriefModalOpen, setAddBriefModalOpen, addBrief, state } = useInvestorHub();
  const [entryMode, setEntryMode] = useState<'paste' | 'structured'>('paste');

  const [rawPaste, setRawPaste] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [headline, setHeadline] = useState('');
  const [regimeNote, setRegimeNote] = useState('Neutral · Waiting for confirmation');
  const [source, setSource] = useState<'Ollama 8AM Brief' | 'Manual Note'>('Ollama 8AM Brief');
  const [focusTags, setFocusTags] = useState<string[]>(['Macro', 'On-Chain', 'RWA', 'Custody']);

  const [macroLiquidity, setMacroLiquidity] = useState('');
  const [onChainDefi, setOnChainDefi] = useState('');
  const [stablecoinsRwa, setStablecoinsRwa] = useState('');
  const [securityCustody, setSecurityCustody] = useState('');
  const [bearCaseSummary, setBearCaseSummary] = useState('');
  const [biasesFlagged, setBiasesFlagged] = useState<string[]>(['Recency Bias', 'Anchoring']);
  const [invalidationText, setInvalidationText] = useState('');

  const isSignedOut = !state.account.signedIn;

  const handleParseRaw = () => {
    if (!rawPaste.trim()) return;
    const parsed = parseDailyBriefMarkdown(rawPaste);
    setHeadline(parsed.headline);
    setMacroLiquidity(parsed.macroLiquidity);
    setOnChainDefi(parsed.onChainDefi);
    setStablecoinsRwa(parsed.stablecoinsRwa);
    setSecurityCustody(parsed.securityCustody);
    setBearCaseSummary(parsed.bearCaseSummary);
    setInvalidationText(parsed.invalidationConditions.join('\n'));
    setEntryMode('structured');
  };

  const toggleTag = (tag: string) => {
    setFocusTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const toggleBias = (bias: string) => {
    setBiasesFlagged((prev) =>
      prev.includes(bias) ? prev.filter((b) => b !== bias) : [...prev, bias]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignedOut) return;

    const finalParsed =
      entryMode === 'paste' && rawPaste.trim() && !headline.trim()
        ? parseDailyBriefMarkdown(rawPaste)
        : null;

    const finalHeadline = (finalParsed?.headline || headline).trim();
    if (!finalHeadline) return;

    addBrief({
      date,
      headline: finalHeadline,
      regimeNote: regimeNote.trim() || 'Market observation',
      source,
      focusTags: focusTags.length > 0 ? focusTags : ['Macro'],
      sections: {
        macroLiquidity: (finalParsed?.macroLiquidity || macroLiquidity).trim() || 'No macro note added.',
        onChainDefi: (finalParsed?.onChainDefi || onChainDefi).trim() || 'No on-chain note added.',
        stablecoinsRwa:
          (finalParsed?.stablecoinsRwa || stablecoinsRwa).trim() || 'No stablecoins/RWA note added.',
        securityCustody:
          (finalParsed?.securityCustody || securityCustody).trim() || 'No security advisory noted.',
      },
      bearCase: {
        biasesFlagged: biasesFlagged.length > 0 ? biasesFlagged : ['Confirmation Bias'],
        bearCaseSummary:
          (finalParsed?.bearCaseSummary || bearCaseSummary).trim() ||
          'Explicitly test the opposite hypothesis before adjusting position weights.',
        invalidationConditions: (() => {
          const manual = invalidationText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);
          return manual.length > 0 ? manual : finalParsed?.invalidationConditions || [];
        })(),
      },
    });

    // Reset and close
    setRawPaste('');
    setHeadline('');
    setMacroLiquidity('');
    setOnChainDefi('');
    setStablecoinsRwa('');
    setSecurityCustody('');
    setBearCaseSummary('');
    setInvalidationText('');
    setAddBriefModalOpen(false);
  };

  return (
    <SlideOverSheet
      open={addBriefModalOpen}
      onClose={() => setAddBriefModalOpen(false)}
      ariaLabel="Add or paste daily investor brief"
      side="right"
      maxWidthClass="sm:max-w-[540px]"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-lg font-semibold ink-primary">
            Sync / Add Daily Brief
          </h2>
          <p className="text-xs ink-secondary mt-0.5">
            Ingest 08:00 AM output from <span className="font-mono">daily_brief.py</span> (Ubuntu + Ollama) or log manually.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddBriefModalOpen(false)}
          aria-label="Close daily brief modal"
          className="w-9 h-9 rounded-lg border border-hairline row-hover flex items-center justify-center ink-secondary hover:ink-primary transition-colors focus-ring shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Switch */}
      <div className="px-6 pt-4 shrink-0">
        <div className="grid grid-cols-2 gap-1 p-1 glass-control">
          <button
            type="button"
            onClick={() => setEntryMode('paste')}
            className={`py-2 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              entryMode === 'paste' ? 'glass-thumb ink-primary' : 'ink-secondary hover:ink-primary'
            }`}
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span>Paste Ollama output</span>
          </button>
          <button
            type="button"
            onClick={() => setEntryMode('structured')}
            className={`py-2 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              entryMode === 'structured'
                ? 'glass-thumb ink-primary'
                : 'ink-secondary hover:ink-primary'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Structured fields</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="brief-date" className="block text-xs font-medium ink-secondary">
              Brief date
            </label>
            <input
              id="brief-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-input-well text-xs font-mono ink-primary focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="brief-source" className="block text-xs font-medium ink-secondary">
              Pipeline source
            </label>
            <select
              id="brief-source"
              value={source}
              onChange={(e) =>
                setSource(e.target.value as 'Ollama 8AM Brief' | 'Manual Note')
              }
              className="w-full h-10 px-3 rounded-lg bg-input-well text-xs ink-primary focus:outline-none"
            >
              <option value="Ollama 8AM Brief">Ollama 8AM Brief (daily_brief.py)</option>
              <option value="Manual Note">Manual Research Note</option>
            </select>
          </div>
        </div>

        {entryMode === 'paste' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="brief-raw-paste" className="text-xs font-medium ink-secondary">
                Paste Markdown or plain text from <span className="font-mono">daily_brief.py</span>
              </label>
              <button
                type="button"
                onClick={() => setRawPaste(SAMPLE_OLLAMA_BRIEF)}
                className="text-xs font-medium text-[#3B82F6] hover:underline whitespace-nowrap"
              >
                Load sample output
              </button>
            </div>
            <textarea
              id="brief-raw-paste"
              rows={11}
              value={rawPaste}
              onChange={(e) => setRawPaste(e.target.value)}
              placeholder="# Headline&#10;## Macro & Liquidity&#10;...&#10;## On-Chain & DeFi Health&#10;...&#10;## Bear Case & Bias Check&#10;..."
              className="w-full p-3 rounded-xl bg-input-well font-mono text-xs ink-primary leading-relaxed focus:outline-none focus:border-[#3B82F6]"
            />
            <button
              type="button"
              onClick={handleParseRaw}
              disabled={!rawPaste.trim()}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-medium glass-btn inline-flex items-center justify-center gap-1.5 disabled:opacity-45"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>Parse sections & review fields</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="brief-headline" className="block text-xs font-medium ink-secondary">
                Headline
              </label>
              <input
                id="brief-headline"
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g., Sticky yields, resilient ETF inflows, and perp reset"
                className="w-full h-10 px-3 rounded-lg bg-input-well text-sm ink-primary focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-regime" className="block text-xs font-medium ink-secondary">
                Regime note
              </label>
              <input
                id="brief-regime"
                type="text"
                value={regimeNote}
                onChange={(e) => setRegimeNote(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium ink-secondary">Focus areas</span>
              <div className="flex flex-wrap gap-1.5">
                {FOCUS_TAG_OPTIONS.map((tag) => {
                  const active = focusTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6]/45 text-[#3B82F6]'
                          : 'bg-input-well border-hairline ink-secondary'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-macro" className="block text-xs font-medium ink-secondary">
                1. Macro & Liquidity
              </label>
              <textarea
                id="brief-macro"
                rows={2}
                value={macroLiquidity}
                onChange={(e) => setMacroLiquidity(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-onchain" className="block text-xs font-medium ink-secondary">
                2. On-Chain & DeFi Health
              </label>
              <textarea
                id="brief-onchain"
                rows={2}
                value={onChainDefi}
                onChange={(e) => setOnChainDefi(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-stables" className="block text-xs font-medium ink-secondary">
                3. Stablecoins & RWA
              </label>
              <textarea
                id="brief-stables"
                rows={2}
                value={stablecoinsRwa}
                onChange={(e) => setStablecoinsRwa(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#F59E0B]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-security" className="block text-xs font-medium ink-secondary">
                4. Security & Custody
              </label>
              <textarea
                id="brief-security"
                rows={2}
                value={securityCustody}
                onChange={(e) => setSecurityCustody(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            {/* Required Bear Case & Bias Check */}
            <div className="p-3.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/[0.05] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#EF4444]">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Bear Case / Cognitive Bias Check (Required)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COGNITIVE_BIAS_OPTIONS.map((bias) => {
                  const selected = biasesFlagged.includes(bias);
                  return (
                    <button
                      key={bias}
                      type="button"
                      onClick={() => toggleBias(bias)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#EF4444]/15 border-[#EF4444]/45 text-[#EF4444]'
                          : 'bg-input-well border-hairline ink-secondary'
                      }`}
                    >
                      {bias}
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                value={bearCaseSummary}
                onChange={(e) => setBearCaseSummary(e.target.value)}
                placeholder="What is the strongest counter-argument or cognitive trap right now?"
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#EF4444]"
              />
              <textarea
                rows={2}
                value={invalidationText}
                onChange={(e) => setInvalidationText(e.target.value)}
                placeholder="One invalidation trigger per line (optional)"
                className="w-full p-2.5 rounded-lg bg-input-well text-xs ink-primary focus:outline-none focus:border-[#EF4444]"
              />
            </div>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSignedOut || (entryMode === 'paste' ? !rawPaste.trim() : !headline.trim())}
            className="w-full py-3 px-4 rounded-xl text-sm font-semibold btn-primary-white disabled:opacity-45 disabled:cursor-not-allowed focus-ring"
          >
            {isSignedOut ? 'Sign in to publish brief' : 'Publish brief to feed'}
          </button>
        </div>
      </form>
    </SlideOverSheet>
  );
}
