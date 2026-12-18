import React from 'react';
import { useInvestorHub } from '../context/InvestorHubContext';
import { useWallet } from '../context/WalletContext';

interface AppFooterProps {
  variant?: 'desktop' | 'mobile';
  onOpenSettings?: () => void;
  onOpenMandate?: () => void;
}

export function AppFooter({
  variant = 'desktop',
  onOpenSettings,
  onOpenMandate,
}: AppFooterProps) {
  const {
    state: hubState,
    setWorkspace,
    setInvestorTab,
    setMandateDrawerOpen,
    exportJsonBackup,
    exportMarkdownBackup,
  } = useInvestorHub();
  const { setActiveTab } = useWallet();

  const handleSettings = () => {
    if (onOpenSettings) {
      onOpenSettings();
      return;
    }
    setWorkspace('vault');
    setActiveTab('settings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMandate = () => {
    if (onOpenMandate) {
      onOpenMandate();
      return;
    }
    setMandateDrawerOpen(true);
  };

  const handleBriefs = () => {
    setWorkspace('investor');
    setInvestorTab('briefs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (variant === 'mobile') {
    return (
      <footer
        aria-label="Site footer"
        className="mt-8 pt-5 border-t border-slate-200/80 dark:border-white/[0.06] space-y-3 text-xs"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-slate-600 dark:text-[#7E8CAB]">
          <button
            type="button"
            onClick={handleMandate}
            className="hover:text-slate-900 dark:hover:text-white transition-colors focus-ring rounded"
          >
            Role Mandate
          </button>
          <button
            type="button"
            onClick={exportJsonBackup}
            className="hover:text-slate-900 dark:hover:text-white transition-colors focus-ring rounded"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={exportMarkdownBackup}
            className="hover:text-slate-900 dark:hover:text-white transition-colors focus-ring rounded"
          >
            Export MD
          </button>
          <button
            type="button"
            onClick={handleSettings}
            className="hover:text-slate-900 dark:hover:text-white transition-colors focus-ring rounded"
          >
            Settings
          </button>
        </div>

        <div className="space-y-1 text-[11px] text-slate-500 dark:text-[#5B6887]">
          <p>
            © 2026 Nest Wallet · {hubState.account.domain}
          </p>
          <p>
            Read-only research &amp; pre-sign simulation workspace · Private keys are never stored.
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer
      aria-label="Site footer"
      className="w-full max-w-[1200px] mx-auto px-4 md:px-8 pt-6 pb-8 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
    >
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 ink-secondary">
          <span className="font-medium ink-primary">Nest Wallet</span>
          <span aria-hidden="true" className="ink-muted">·</span>
          <span className="font-mono">{hubState.account.domain}</span>
          <span aria-hidden="true" className="ink-muted">·</span>
          <span>© 2026</span>
        </div>
        <p className="text-[11px] ink-muted">
          Read-only crypto research &amp; EVM pre-sign simulation · Private keys never leave your hardware signer.
        </p>
      </div>

      <nav
        aria-label="Footer links"
        className="flex flex-wrap items-center gap-x-5 gap-y-2 ink-secondary shrink-0"
      >
        <button
          type="button"
          onClick={handleBriefs}
          className="hover:ink-primary transition-colors whitespace-nowrap focus-ring rounded"
        >
          Daily Briefs
        </button>
        <button
          type="button"
          onClick={handleMandate}
          className="hover:ink-primary transition-colors whitespace-nowrap focus-ring rounded"
        >
          Role Mandate
        </button>
        <button
          type="button"
          onClick={exportJsonBackup}
          className="hover:ink-primary transition-colors whitespace-nowrap focus-ring rounded"
        >
          Export JSON
        </button>
        <button
          type="button"
          onClick={exportMarkdownBackup}
          className="hover:ink-primary transition-colors whitespace-nowrap focus-ring rounded"
        >
          Export Markdown
        </button>
        <button
          type="button"
          onClick={handleSettings}
          className="hover:ink-primary transition-colors whitespace-nowrap focus-ring rounded"
        >
          Vault Settings
        </button>
      </nav>
    </footer>
  );
}
