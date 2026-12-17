import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { formatFiat, NETWORKS, shortenAddress } from '../data/initialWalletData';
import { TokenIcon } from './TokenIcon';

export function ApprovalsView() {
  const { approvals, mode, settings, revokeApproval } = useWallet();
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const totalExposedUsd = useMemo(
    () => approvals.reduce((sum, a) => sum + a.exposureUsd, 0),
    [approvals]
  );
  const unlimitedCount = useMemo(
    () => approvals.filter((a) => a.isUnlimited).length,
    [approvals]
  );

  const handleRevoke = (id: string) => {
    setRevokingId(id);
    window.setTimeout(() => {
      revokeApproval(id);
      setRevokingId(null);
    }, 320);
  };

  return (
    <div className="space-y-6">
      {/* Exposure Summary Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="surface-panel p-4 space-y-1">
          <p className="text-xs ink-secondary">Active contract approvals</p>
          <p className="font-mono tabular-nums text-2xl font-semibold ink-primary">
            {approvals.length}
          </p>
        </div>
        <div className="surface-panel p-4 space-y-1">
          <p className="text-xs ink-secondary">Unlimited spenders</p>
          <p
            className={`font-mono tabular-nums text-2xl font-semibold ${
              unlimitedCount > 0
                ? 'text-amber-600 dark:text-[#FFB547]'
                : 'text-emerald-600 dark:text-[#2DF5C6]'
            }`}
          >
            {unlimitedCount}
          </p>
        </div>
        <div className="surface-panel p-4 space-y-1">
          <p className="text-xs ink-secondary">Total approved exposure</p>
          <p className="font-mono tabular-nums text-2xl font-semibold ink-primary">
            {formatFiat(totalExposedUsd, settings.currency)}
          </p>
        </div>
      </section>

      {/* Approvals Table */}
      <section className="surface-panel overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline">
          <h3 className="font-display text-base font-semibold ink-primary">
            Token spending permissions
          </h3>
          <p className="text-xs ink-secondary mt-0.5">
            Revoking sets a contract’s ERC-20 allowance back to zero so it cannot move your tokens.
          </p>
        </div>

        {approvals.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-2.5">
            <ShieldCheck className="w-8 h-8 text-emerald-600 dark:text-[#2DF5C6] mx-auto" />
            <p className="text-sm font-medium ink-primary">Zero active spending allowances</p>
            <p className="text-xs ink-secondary max-w-md mx-auto">
              No external smart contracts currently hold permission to spend your tokens.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {approvals.map((item) => {
              const isCritical = item.riskLevel === 'critical';
              const isCaution = item.riskLevel === 'caution';
              return (
                <div
                  key={item.id}
                  className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 row-hover transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <TokenIcon symbol={item.tokenSymbol} size={36} />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <p className="text-sm font-medium ink-primary">{item.spenderName}</p>
                        <span className="text-xs ink-muted">·</span>
                        <span className="text-xs ink-secondary">{NETWORKS[item.network].shortName}</span>
                        {mode === 'sentinel' && (
                          <>
                            <span className="text-xs ink-muted">·</span>
                            <span className="font-mono text-xs text-sky-600 dark:text-[#19C8FF]">
                              {shortenAddress(item.spenderAddress)}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-xs ink-secondary leading-relaxed">{item.riskReason}</p>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs pt-0.5">
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            isCritical
                              ? 'text-red-600 dark:text-[#FF5B5B]'
                              : isCaution
                                ? 'text-amber-600 dark:text-[#FFB547]'
                                : 'text-emerald-600 dark:text-[#2DF5C6]'
                          }`}
                        >
                          {isCritical ? (
                            <ShieldAlert className="w-3.5 h-3.5" />
                          ) : isCaution ? (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isCritical ? 'Critical risk' : isCaution ? 'Review recommended' : 'Bounded & verified'}
                          </span>
                        </span>
                        <span className="ink-muted">·</span>
                        <span className="font-mono tabular-nums ink-strong">
                          Allowance: {item.allowanceLabel} ({formatFiat(item.exposureUsd, settings.currency)})
                        </span>
                        <span className="ink-muted">·</span>
                        <span className="ink-muted">Granted {item.grantedAt}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={revokingId === item.id}
                    onClick={() => handleRevoke(item.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 focus-ring ${
                      isCritical
                        ? 'bg-[#EF4444] hover:bg-red-500 text-white'
                        : 'glass-btn'
                    }`}
                  >
                    {revokingId === item.id ? 'Revoking…' : 'Revoke access'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
