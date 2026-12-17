import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowDownUp,
  ArrowUpRight,
  Check,
  Copy,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import {
  formatFiat,
  formatRelativeTime,
  formatTokenAmount,
  NETWORKS,
  shortenAddress,
} from '../data/initialWalletData';
import type { TransactionRecord } from '../types/wallet';
import { SlideOverSheet } from './SlideOverSheet';
import { TokenIcon } from './TokenIcon';

interface TransactionDetailSheetProps {
  transaction: TransactionRecord | null;
  onClose: () => void;
}

export function TransactionDetailSheet({ transaction, onClose }: TransactionDetailSheetProps) {
  const { mode, settings, addToast } = useWallet();
  const [copiedHash, setCopiedHash] = useState(false);

  const handleCopyHash = async () => {
    if (!transaction) return;
    try {
      await navigator.clipboard.writeText(transaction.txHash);
    } catch {
      // Clipboard may be restricted in embedded preview
    }
    setCopiedHash(true);
    addToast({
      tone: 'success',
      title: 'Transaction hash copied',
      detail: shortenAddress(transaction.txHash),
    });
    window.setTimeout(() => setCopiedHash(false), 1800);
  };

  const isBlocked = transaction?.status === 'blocked';

  return (
    <SlideOverSheet
      open={Boolean(transaction)}
      onClose={onClose}
      ariaLabel="Transaction details"
      side="right"
      maxWidthClass="sm:max-w-[480px]"
    >
      {transaction && (
        <>
          {/* Header */}
          <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                  isBlocked
                    ? 'bg-rose-500/[0.10] border-rose-500/30 text-rose-600 dark:bg-[#FF5B5B]/[0.12] dark:border-[#FF5B5B]/30 dark:text-[#FF5B5B]'
                    : transaction.type === 'receive'
                      ? 'bg-emerald-500/[0.10] border-emerald-500/30 text-emerald-700 dark:bg-[#2DF5C6]/[0.12] dark:border-[#2DF5C6]/30 dark:text-[#2DF5C6]'
                      : transaction.type === 'revoke'
                        ? 'bg-sky-500/[0.10] border-sky-500/30 text-sky-700 dark:bg-[#19C8FF]/[0.12] dark:border-[#19C8FF]/30 dark:text-[#19C8FF]'
                        : 'bg-input-well ink-strong'
                }`}
              >
                {isBlocked ? (
                  <ShieldAlert className="w-4 h-4" />
                ) : transaction.type === 'receive' ? (
                  <ArrowDownLeft className="w-4 h-4" />
                ) : transaction.type === 'swap' ? (
                  <ArrowDownUp className="w-4 h-4" />
                ) : transaction.type === 'revoke' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <ArrowUpRight className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold ink-primary truncate">
                  {transaction.title}
                </h2>
                <p className="text-xs ink-secondary mt-0.5 truncate">
                  {isBlocked ? 'Intercepted & Blocked' : 'Confirmed'} ·{' '}
                  {NETWORKS[transaction.network].shortName} ·{' '}
                  {formatRelativeTime(transaction.timestamp)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close transaction details"
              className="w-9 h-9 rounded-lg border border-hairline row-hover flex items-center justify-center ink-secondary hover:ink-primary transition-colors focus-ring shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Risk Audit Summary */}
            <div
              className={`p-4 rounded-xl border ${
                isBlocked
                  ? 'bg-rose-500/[0.08] border-rose-500/30 dark:bg-[#FF5B5B]/[0.09] dark:border-[#FF5B5B]/30'
                  : 'bg-emerald-500/[0.08] border-emerald-500/25 dark:bg-[#2DF5C6]/[0.07] dark:border-[#2DF5C6]/25'
              }`}
            >
              <p
                className={`text-xs font-semibold ${
                  isBlocked ? 'text-rose-700 dark:text-[#FF7878]' : 'text-emerald-700 dark:text-[#2DF5C6]'
                }`}
              >
                {isBlocked ? 'Threat blocked prior to broadcast' : 'Pre-sign safety audit passed'}
              </p>
              <p className="text-xs ink-strong mt-1 leading-relaxed">
                {transaction.riskSummary}
              </p>
            </div>

            {/* Balance Movements */}
            <section className="glass-recessed divide-y divide-hairline">
              <div className="px-4 py-3 text-xs font-medium ink-secondary">
                {isBlocked ? 'Prevented balance movement' : 'Recorded balance changes'}
              </div>
              {transaction.balanceDiffs.length === 0 ? (
                <div className="px-4 py-3.5 text-xs text-sky-700 dark:text-[#19C8FF] font-mono">
                  ERC-20 spending allowance reset to 0
                </div>
              ) : (
                transaction.balanceDiffs.map((diff, idx) => (
                  <div
                    key={`${diff.symbol}-${idx}`}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <TokenIcon symbol={diff.symbol} size={30} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium ink-primary truncate">{diff.name}</p>
                        <p className="text-xs ink-secondary">
                          {diff.direction === 'in' ? 'Credited' : 'Debited'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <p
                        className={`text-sm font-semibold ${
                          isBlocked
                            ? 'text-rose-600 dark:text-[#FF5B5B] line-through'
                            : diff.direction === 'in'
                              ? 'text-emerald-700 dark:text-[#2DF5C6]'
                              : 'ink-primary'
                        }`}
                      >
                        {diff.direction === 'in' ? '+' : '-'}
                        {formatTokenAmount(Math.abs(diff.delta))} {diff.symbol}
                      </p>
                      <p className="text-xs ink-muted">
                        {formatFiat(diff.usdValue, settings.currency)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </section>

            {/* Execution Metadata */}
            <section className="glass-recessed divide-y divide-hairline text-xs">
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <span className="ink-secondary">Counterparty</span>
                <span className="ink-primary font-medium truncate">{transaction.counterparty}</span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <span className="ink-secondary">Address</span>
                <span className="font-mono ink-strong">
                  {shortenAddress(transaction.counterpartyAddress)}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <span className="ink-secondary">Network fee</span>
                <span className="font-mono tabular-nums ink-primary">
                  {isBlocked
                    ? '$0.00 (Canceled)'
                    : `${formatFiat(transaction.gasCostUsd, settings.currency)} · ${transaction.gasGwei} gwei`}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <span className="ink-secondary">Orderflow</span>
                <span className="ink-primary">
                  {transaction.mevProtected ? 'MEV Protected Relay' : 'Standard RPC'}
                </span>
              </div>
              {!isBlocked && (
                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="ink-secondary">Transaction hash</span>
                  <button
                    type="button"
                    onClick={handleCopyHash}
                    className="inline-flex items-center gap-1.5 font-mono ink-strong hover:ink-primary transition-colors"
                  >
                    <span>{shortenAddress(transaction.txHash)}</span>
                    {copiedHash ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-[#2DF5C6]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 ink-muted" />
                    )}
                  </button>
                </div>
              )}
            </section>

            {/* Sentinel Calldata Inspector */}
            {mode === 'sentinel' && (
              <section className="bg-sky-500/[0.06] dark:bg-[#0B0C0E] border border-sky-600/25 dark:border-[#19C8FF]/25 rounded-xl p-4 space-y-2.5 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-sky-700 dark:text-[#19C8FF] font-medium">Sentinel calldata trace</span>
                  <span className="ink-muted">{NETWORKS[transaction.network].shortName}</span>
                </div>
                <div>
                  <span className="ink-muted">Method: </span>
                  <span className="ink-primary">{transaction.calldataMethod}</span>
                </div>
                <p className="p-2.5 rounded-lg bg-input-well ink-secondary break-all">
                  {transaction.calldataHex}
                </p>
              </section>
            )}
          </div>
        </>
      )}
    </SlideOverSheet>
  );
}
