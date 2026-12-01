import React, { useMemo, useState } from 'react';
import { Pencil, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import {
  ANALYTICS_PERIOD_LABELS,
  AnalyticsPeriod,
  BankCard,
  PokoMood,
  toPastelSwatch,
} from '../types/models';
import { BudgetUiState } from '../state/useBudgetStore';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import {
  GhibliSpiritMascot,
  SectionHeading,
} from '../components/GhibliMotion';
import {
  GhibliCashflowBarChart,
  GhibliDailyRhythmChart,
  GhibliDonutChart,
} from '../components/AnalyticsCharts';
import { IconBadgeGlyph } from '../components/IconResolver';
import { MonthlyBudgetGuideDialog } from '../components/SanctuaryAndSettingsSheets';

export const InsightsScreen: React.FC<{
  uiState: BudgetUiState;
  isLanternNight: boolean;
  onSelectPeriod: (period: AnalyticsPeriod) => void;
  onSelectCard: (cardId: number | null) => void;
  onSetMonthlyBudget: (amountCentavos: number) => void;
}> = ({ uiState, isLanternNight, onSelectPeriod, onSelectCard, onSetMonthlyBudget }) => {
  const [selectedSliceIndex, setSelectedSliceIndex] = useState<number | null>(null);
  const [showBudgetDialog, setShowBudgetDialog] = useState(false);

  const snap = uiState.analyticsSnapshot;

  const pokoMood: PokoMood = useMemo(() => {
    if (snap.netCashflowCentavos > 0 || snap.savingsRatePercent >= 15) return 'HAPPY';
    return isLanternNight ? 'COZY_NIGHT' : 'CALM';
  }, [snap.netCashflowCentavos, snap.savingsRatePercent, isLanternNight]);

  const periodHeadline = useMemo(() => {
    if (uiState.analyticsPeriod === 'CURRENT_PAY_CYCLE' && uiState.payCycleConfig.showPaydayCountdown) {
      return `This Cycle (${uiState.payCycleWindow.periodTitle})`;
    }
    return ANALYTICS_PERIOD_LABELS[uiState.analyticsPeriod];
  }, [uiState.analyticsPeriod, uiState.payCycleConfig.showPaydayCountdown, uiState.payCycleWindow]);

  const budgetCentavos = uiState.payCycleConfig.monthlyBudgetCentavos;
  const budgetRatio =
    budgetCentavos > 0 ? Math.min(1.5, snap.thisMonthExpenseCentavos / budgetCentavos) : 0;

  return (
    <div className="space-y-5">
      <SectionHeading
        title="Meadow Insights"
        subtitle="Gentle visual story of your cashflow and habits"
      />

      {/* Filter Chips: Period & Wallet */}
      <div className="space-y-2">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {(Object.keys(ANALYTICS_PERIOD_LABELS) as AnalyticsPeriod[]).map((p) => {
            const label =
              p === 'CURRENT_PAY_CYCLE' && !uiState.payCycleConfig.showPaydayCountdown
                ? 'Last 15 Days'
                : ANALYTICS_PERIOD_LABELS[p];
            return (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setSelectedSliceIndex(null);
                  onSelectPeriod(p);
                }}
                className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-bold border cursor-pointer transition whitespace-nowrap ${
                  uiState.analyticsPeriod === p
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {uiState.cards.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => onSelectCard(null)}
              className={`shrink-0 h-8 px-3 rounded-full text-[11px] font-bold border cursor-pointer ${
                uiState.analyticsCardId === null
                  ? 'bg-[var(--secondary-container)] border-[var(--secondary)] text-[var(--on-secondary-container)]'
                  : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
              }`}
            >
              All Wallets
            </button>
            {uiState.cards.map((c: BankCard) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCard(c.id)}
                className={`shrink-0 h-8 px-3 rounded-full text-[11px] font-bold border cursor-pointer ${
                  uiState.analyticsCardId === c.id
                    ? 'bg-[var(--secondary-container)] border-[var(--secondary)] text-[var(--on-secondary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hero Summary Card */}
      <section className="rounded-[26px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-5 space-y-4 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <GhibliSpiritMascot isLanternNight={isLanternNight} mood={pokoMood} size={44} />
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--primary)]">{periodHeadline}</div>
              <div className="text-sm font-semibold text-[var(--ink)] mt-0.5 leading-snug">
                {snap.totalIncomeCentavos === 0 && snap.totalExpenseCentavos === 0
                  ? 'Quiet waters — ready for your first entry'
                  : snap.netCashflowCentavos >= 0
                    ? 'Steady flow — staying above water'
                    : 'Gentle heads-up — spending exceeds income'}
              </div>
            </div>
          </div>

          {snap.expenseDeltaPercent !== null && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 tabular-nums ${
                snap.expenseDeltaPercent <= 0
                  ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]'
                  : 'bg-[var(--error-container)] text-[var(--on-error-container)]'
              }`}
            >
              {snap.expenseDeltaPercent <= 0 ? (
                <TrendingDown size={13} />
              ) : (
                <TrendingUp size={13} />
              )}
              {snap.expenseDeltaPercent > 0 ? '+' : ''}
              {snap.expenseDeltaPercent}% vs last mo
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <div className="text-[11px] text-[var(--muted-ink)]">Income</div>
            <div className="text-sm font-bold text-[var(--primary)] tabular-nums mt-0.5">
              {CurrencyFormatter.formatPesoCompact(snap.totalIncomeCentavos)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--muted-ink)]">Spent</div>
            <div className="text-sm font-bold text-[var(--error)] tabular-nums mt-0.5">
              {CurrencyFormatter.formatPesoCompact(snap.totalExpenseCentavos)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--muted-ink)]">Saved</div>
            <div className="text-sm font-bold text-[var(--secondary)] tabular-nums mt-0.5">
              {snap.savingsRatePercent}%
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface-warm)]/80 border border-[var(--outline-variant)]/50 px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--muted-ink)]">Net Cashflow</span>
          <span className="text-sm font-bold text-[var(--primary)] tabular-nums">
            {CurrencyFormatter.formatPeso(snap.netCashflowCentavos, true)}
          </span>
        </div>
      </section>

      {/* Cozy Monthly Guide Card */}
      <section className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-medium text-[var(--ink)]">
              Cozy Monthly Guide
            </h3>
            <p className="text-xs text-[var(--muted-ink)] tabular-nums">
              {budgetCentavos > 0
                ? `${CurrencyFormatter.formatPeso(snap.thisMonthExpenseCentavos)} spent of ${CurrencyFormatter.formatPeso(budgetCentavos)} this month`
                : 'Set an optional monthly spending guide for gentle pacing'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBudgetDialog(true)}
            className="h-9 px-3 rounded-xl bg-[var(--primary-container)] text-[var(--on-primary-container)] text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Pencil size={13} />
            <span>{budgetCentavos > 0 ? 'Edit' : 'Set Guide'}</span>
          </button>
        </div>

        {budgetCentavos > 0 && (
          <div className="space-y-1">
            <div className="w-full h-3 rounded-full bg-[var(--surface-warm)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, Math.round(budgetRatio * 100))}%`,
                  backgroundColor:
                    budgetRatio > 1
                      ? 'var(--error)'
                      : budgetRatio > 0.8
                        ? 'var(--tertiary)'
                        : 'var(--primary)',
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-semibold text-[var(--muted-ink)] tabular-nums">
              <span>{Math.round((snap.thisMonthExpenseCentavos / budgetCentavos) * 100)}% used</span>
              <span>
                {budgetCentavos >= snap.thisMonthExpenseCentavos
                  ? `${CurrencyFormatter.formatPesoCompact(budgetCentavos - snap.thisMonthExpenseCentavos)} remaining`
                  : `${CurrencyFormatter.formatPesoCompact(snap.thisMonthExpenseCentavos - budgetCentavos)} over guide`}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Spending Breakdown Donut + Category Bars */}
      <section className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-medium text-[var(--ink)]">
            Spending Breakdown
          </h3>
          {snap.topCategory && (
            <span className="text-[11px] font-bold text-[var(--primary)]">
              Top: {snap.topCategory.categoryName}
            </span>
          )}
        </div>

        <GhibliDonutChart
          slices={snap.categorySlices}
          totalExpenseCentavos={snap.totalExpenseCentavos}
          selectedIndex={selectedSliceIndex}
          onSelectSlice={setSelectedSliceIndex}
        />

        {snap.topCategory && (
          <div className="rounded-2xl bg-[var(--surface-warm)]/65 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[var(--ink)]">
            <Sparkles size={15} className="text-[var(--primary)] shrink-0" />
            <span>
              <strong>{snap.topCategory.categoryName}</strong> makes up{' '}
              <strong>{Math.round(snap.topCategory.sharePercent)}%</strong> of your spending in this window.
            </span>
          </div>
        )}

        {snap.categorySlices.length === 0 ? (
          <p className="text-xs text-[var(--muted-ink)] text-center py-2">
            No expenses logged in this period yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {snap.categorySlices.map((slice, idx) => {
              const sw = toPastelSwatch(slice.pastelColorKey);
              const selected = selectedSliceIndex === idx;
              return (
                <button
                  key={slice.categoryId ?? idx}
                  type="button"
                  onClick={() => setSelectedSliceIndex(selected ? null : idx)}
                  className={`w-full text-left rounded-2xl p-2.5 transition cursor-pointer ${
                    selected ? 'bg-[var(--primary-container)]/45' : 'hover:bg-[var(--surface-warm)]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
                      >
                        <IconBadgeGlyph iconKey={slice.iconKey} size={15} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--ink)] truncate">
                          {slice.categoryName}
                        </div>
                        <div className="text-[10px] text-[var(--muted-ink)]">
                          {slice.transactionCount} transaction{slice.transactionCount === 1 ? '' : 's'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-[var(--ink)] tabular-nums">
                        {CurrencyFormatter.formatPeso(slice.amountCentavos)}
                      </div>
                      <div className="text-[10px] text-[var(--muted-ink)] tabular-nums">
                        {Math.round(slice.sharePercent)}%
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--surface-warm)] mt-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.round(slice.sharePercent))}%`,
                        backgroundColor: sw.chartFill,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Weekly Daily Rhythm */}
      <GhibliDailyRhythmChart
        points={snap.dailySpendBars}
        calmDaysCount={snap.calmDaysInWeekCount}
        isLanternNight={isLanternNight}
      />

      {/* Fixed vs Everyday + Pace & Peak */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-4 space-y-2.5">
          <h3 className="font-display text-base font-medium text-[var(--ink)]">
            Fixed vs Everyday
          </h3>
          <div className="flex justify-between text-xs">
            <span className="text-[var(--muted-ink)]">Recurring Bills</span>
            <span className="font-bold text-[var(--ink)] tabular-nums">
              {CurrencyFormatter.formatPeso(snap.recurringExpenseCentavos)}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[var(--muted-ink)]">Everyday Spend</span>
            <span className="font-bold text-[var(--ink)] tabular-nums">
              {CurrencyFormatter.formatPeso(snap.discretionaryExpenseCentavos)}
            </span>
          </div>
        </div>

        <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-4 space-y-2.5">
          <h3 className="font-display text-base font-medium text-[var(--ink)]">Pace & Peak</h3>
          <div className="flex justify-between text-xs">
            <span className="text-[var(--muted-ink)]">Daily Pace</span>
            <span className="font-bold text-[var(--ink)] tabular-nums">
              {CurrencyFormatter.formatPeso(snap.dailyBurnRateCentavos)}/day
            </span>
          </div>
          <div className="flex justify-between text-xs gap-2">
            <span className="text-[var(--muted-ink)] shrink-0">Biggest Expense</span>
            <span className="font-bold text-[var(--ink)] tabular-nums truncate">
              {snap.biggestExpenseAmountCentavos > 0
                ? `${CurrencyFormatter.formatPesoCompact(snap.biggestExpenseAmountCentavos)}${
                    snap.biggestExpenseLabel ? ` (${snap.biggestExpenseLabel})` : ''
                  }`
                : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* 6-Month Cashflow Rhythm */}
      <GhibliCashflowBarChart bars={snap.periodBars} isLanternNight={isLanternNight} />

      <MonthlyBudgetGuideDialog
        open={showBudgetDialog}
        currentBudgetCentavos={budgetCentavos}
        onDismiss={() => setShowBudgetDialog(false)}
        onSave={onSetMonthlyBudget}
      />
    </div>
  );
};
