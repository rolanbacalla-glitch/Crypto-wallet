import React from 'react';
import { Lock, Moon, RotateCcw, Shield, Sun, Terminal } from 'lucide-react';
import { useInvestorHub } from '../context/InvestorHubContext';
import { useWallet } from '../context/WalletContext';
import { formatFiat } from '../data/initialWalletData';
import type { ThemeMode } from '../types/investorHub';
import type { CurrencyCode, MevRelay, WalletMode } from '../types/wallet';
import { ConfirmButton } from './ConfirmButton';
import { SlidingSegmentedControl } from './SlidingSegmentedControl';

export function SettingsView() {
  const { mode, setMode, settings, updateSettings, resetSandbox, lockVault, addToast } = useWallet();
  const { theme, setTheme } = useInvestorHub();

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Experience & Display */}
      <section className="surface-panel divide-y divide-hairline">
        <div className="px-5 py-4">
          <h3 className="font-display text-base font-semibold ink-primary">
            Workspace & display
          </h3>
          <p className="text-xs ink-secondary mt-0.5">
            Configure your color theme, safety interface depth, and fiat display currency.
          </p>
        </div>

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium ink-primary">Appearance theme</p>
            <p className="text-xs ink-secondary">
              Switch between high-contrast daylight mode and matte graphite dark mode.
            </p>
          </div>
          <SlidingSegmentedControl<ThemeMode>
            layoutId="settingsThemeThumb"
            ariaLabel="Appearance theme"
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
            ]}
            className="shrink-0"
          />
        </div>

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium ink-primary">Default interface mode</p>
            <p className="text-xs ink-secondary">
              Guardian emphasizes plain-English clarity; Sentinel exposes calldata, gas, and traces.
            </p>
          </div>
          <SlidingSegmentedControl<WalletMode>
            layoutId="settingsModeThumb"
            ariaLabel="Default interface mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'guardian', label: 'Guardian', icon: Shield, accent: 'emerald' },
              { value: 'sentinel', label: 'Sentinel', icon: Terminal, accent: 'sky' },
            ]}
            className="shrink-0"
          />
        </div>

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium ink-primary">Display currency</p>
            <p className="text-xs ink-secondary">
              Converts all balances, diffs, and spend limits live across the Vault Simulator.
            </p>
          </div>
          <SlidingSegmentedControl<CurrencyCode>
            layoutId="settingsCurrencyThumb"
            ariaLabel="Display currency"
            value={settings.currency}
            onChange={(cur) => {
              updateSettings({ currency: cur });
              addToast({ tone: 'info', title: `Currency switched to ${cur}` });
            }}
            mono
            options={[
              { value: 'USD', label: 'USD' },
              { value: 'GBP', label: 'GBP' },
              { value: 'EUR', label: 'EUR' },
            ]}
            className="shrink-0"
          />
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium ink-primary">Reduce transparency</p>
            <p className="text-xs ink-secondary">
              Replaces translucent glass surfaces with crisp opaque backgrounds.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.reduceTransparency}
            onClick={() => {
              const next = !settings.reduceTransparency;
              updateSettings({ reduceTransparency: next });
              addToast({
                tone: 'info',
                title: next ? 'Reduced transparency enabled' : 'Liquid Glass transparency restored',
              });
            }}
            className={`w-11 h-6 rounded-full transition-colors relative shrink-0 focus-ring ${
              settings.reduceTransparency
                ? 'bg-emerald-600 dark:bg-[#2DF5C6]'
                : 'bg-slate-300 dark:bg-white/[0.14]'
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full transition-transform absolute top-1 ${
                settings.reduceTransparency
                  ? 'translate-x-6 bg-white dark:bg-[#050507]'
                  : 'translate-x-1 bg-white'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Safety Guardrails */}
      <section className="surface-panel divide-y divide-hairline">
        <div className="px-5 py-4">
          <h3 className="font-display text-base font-semibold ink-primary">
            Safety guardrails & execution
          </h3>
          <p className="text-xs ink-secondary mt-0.5">
            Rules evaluated automatically inside Nest’s Pre-Sign Simulator.
          </p>
        </div>

        <div className="px-5 py-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium ink-primary">Daily outbound spend limit</p>
              <p className="text-xs ink-secondary">
                Triggers a caution check when 24h transfers exceed this threshold.
              </p>
            </div>
            <span className="font-mono tabular-nums text-sm font-semibold text-emerald-600 dark:text-[#2DF5C6]">
              {formatFiat(settings.dailySpendLimitUsd, settings.currency)}
            </span>
          </div>
          <input
            type="range"
            min={1000}
            max={50000}
            step={1000}
            value={settings.dailySpendLimitUsd}
            onChange={(e) => updateSettings({ dailySpendLimitUsd: Number(e.target.value) })}
            aria-label={`Daily outbound spend limit in ${settings.currency}`}
            className="w-full accent-emerald-600 dark:accent-[#2DF5C6] cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[11px] ink-muted">
            <span>{formatFiat(1000, settings.currency)}</span>
            <span>{formatFiat(25000, settings.currency)}</span>
            <span>{formatFiat(50000, settings.currency)}</span>
          </div>
        </div>

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium ink-primary">Default MEV orderflow relay</p>
            <p className="text-xs ink-secondary">
              Routes transactions privately to protect swaps from front-running and sandwich bots.
            </p>
          </div>
          <select
            aria-label="Default MEV orderflow relay"
            value={settings.defaultMevRelay}
            onChange={(e) => updateSettings({ defaultMevRelay: e.target.value as MevRelay })}
            className="h-9 px-3 rounded-lg bg-input-well text-xs ink-primary focus:outline-none"
          >
            <option value="flashbots">Flashbots Protect (Recommended)</option>
            <option value="mev-blocker">MEV Blocker</option>
            <option value="public">Public Mempool (Unprotected)</option>
          </select>
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium ink-primary">
              Require explicit risk acknowledgment
            </p>
            <p className="text-xs ink-secondary">
              Forces an extra confirmation checkbox before overriding critical simulation blocks.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.requireRiskConfirmation}
            onClick={() =>
              updateSettings({ requireRiskConfirmation: !settings.requireRiskConfirmation })
            }
            className={`w-11 h-6 rounded-full transition-colors relative shrink-0 focus-ring ${
              settings.requireRiskConfirmation
                ? 'bg-emerald-600 dark:bg-[#2DF5C6]'
                : 'bg-slate-300 dark:bg-white/[0.14]'
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full transition-transform absolute top-1 ${
                settings.requireRiskConfirmation
                  ? 'translate-x-6 bg-white dark:bg-[#050507]'
                  : 'translate-x-1 bg-white'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Vault Session & Sandbox Controls */}
      <section className="surface-panel p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-sm font-semibold ink-primary">
            Vault session & sandbox data
          </h3>
          <p className="text-xs ink-secondary mt-0.5">
            Lock the vault screen or restore default demo balances, approvals, and history.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={lockVault}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium glass-btn whitespace-nowrap focus-ring"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock vault</span>
          </button>
          <ConfirmButton
            label="Reset sandbox"
            confirmLabel="Confirm reset"
            onConfirm={resetSandbox}
            icon={<RotateCcw className="w-3.5 h-3.5" />}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium glass-btn hover:border-red-500/40 hover:text-red-600 dark:hover:text-[#FF8A8A] whitespace-nowrap focus-ring"
          />
        </div>
      </section>
    </div>
  );
}
