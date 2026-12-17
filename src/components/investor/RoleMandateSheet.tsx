import React, { useState } from 'react';
import { Check, Copy, RotateCcw, Terminal, X } from 'lucide-react';
import { useInvestorHub } from '../../context/InvestorHubContext';
import { useWallet } from '../../context/WalletContext';
import { SlideOverSheet } from '../SlideOverSheet';

export function RoleMandateSheet() {
  const {
    mandateDrawerOpen,
    setMandateDrawerOpen,
    state,
    updateRolePrompt,
    resetRolePrompt,
  } = useInvestorHub();
  const { addToast } = useWallet();
  const [copied, setCopied] = useState(false);

  const isSignedOut = !state.account.signedIn;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(state.rolePromptText);
    } catch {
      // Fallback safely inside sandboxed iframe
    }
    setCopied(true);
    addToast({
      tone: 'success',
      title: 'Copied role_prompt.txt',
      detail: 'Ready to paste into your Ubuntu / Ollama daily_brief.py pipeline.',
    });
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <SlideOverSheet
      open={mandateDrawerOpen}
      onClose={() => setMandateDrawerOpen(false)}
      ariaLabel="Role Mandate Drawer"
      side="right"
      maxWidthClass="sm:max-w-[540px]"
    >
      <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6] shrink-0">
            <Terminal className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold ink-primary truncate">
              Role Mandate (<span className="font-mono">role_prompt.txt</span>)
            </h2>
            <p className="text-xs ink-secondary mt-0.5 truncate">
              System prompt governing your Ubuntu + Ollama 08:00 AM brief pipeline
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMandateDrawerOpen(false)}
          aria-label="Close role mandate drawer"
          className="w-9 h-9 rounded-lg border border-hairline row-hover flex items-center justify-center ink-secondary hover:ink-primary transition-colors focus-ring shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs ink-secondary">
            Edit directly or copy into <span className="font-mono">~/crypto-hub/role_prompt.txt</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSignedOut}
              onClick={resetRolePrompt}
              className="px-3 py-1.5 rounded-lg text-xs font-medium glass-btn inline-flex items-center gap-1.5 disabled:opacity-45 whitespace-nowrap focus-ring"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset default</span>
            </button>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-primary-white inline-flex items-center gap-1.5 whitespace-nowrap focus-ring"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy for Ollama'}</span>
            </button>
          </div>
        </div>

        <label htmlFor="role-prompt-editor" className="sr-only">
          Role prompt text editor
        </label>
        <textarea
          id="role-prompt-editor"
          rows={20}
          disabled={isSignedOut}
          value={state.rolePromptText}
          onChange={(e) => updateRolePrompt(e.target.value)}
          className="w-full p-4 rounded-xl bg-input-well font-mono text-xs ink-primary leading-relaxed focus:outline-none focus:border-[#3B82F6] disabled:opacity-60"
        />

        <div className="glass-recessed p-3.5 text-xs ink-secondary leading-relaxed">
          Changes save automatically to browser storage and are included in every JSON and Markdown backup export.
        </div>
      </div>
    </SlideOverSheet>
  );
}
