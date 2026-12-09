import React, { useMemo, useState } from 'react';
import {
  Flame,
  Pencil,
  ReceiptText,
  Sparkles,
  Sprout,
} from 'lucide-react';
import {
  ANALYTICS_PERIOD_LABELS,
  AnalyticsPeriod,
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
  onSelectCard?: (cardId: number | null) => void;
  onSetMonthlyBudget: (amountCentavos: number) => void;
}> = ({ uiState, isLanternNight, onSelectPeriod, onSetMonthlyBudget }) => {
  const [selectedSliceIndex, setSelectedSliceIndex] = useState<number | null>(null);
  const [showBudgetDialog, setShowBudgetDialog] = useState(false);

  const snap = uiState.analyticsSnapshot;

  const pokoMood: PokoMood = useMemo(() => {
    if (snap.netCashflowCentavos > 0 || snap.savingsRatePercent >= 15) return 'HAPPY';
    return isLanternNight ? 'COZY_NIGHT' : 'CALM';
  }, [snap.netCashflowCentavos, snap.savingsRatePercent, isLanternNight]);

  const periodHeadline = useMemo(() => {
    if (uiState.analyticsPeriod === 'CURRENT_PAY_CYCLE') {
      return 'Last 15 Days';
    }
    return ANALYTICS_PERIOD_LABELS[uiState.analyticsPeriod];
  }, [uiState.analyticsPeriod]);

  const budgetCentavos = uiState.payCycleConfig.monthlyBudgetCentavos;
  const budgetRatio =
    budgetCentavos > 0 ? Math.min(1.5, snap.thisMonthExpenseCentavos / budgetCentavos) : 0;

  const daysRemainingInMonth = useMemo(() => {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Math.max(1, lastDay - now.getDate() + 1);
  }, []);

  const dailyRemainingGuideCentavos =
    budgetCentavos > 0 && budgetCentavos > snap.thisMonthExpenseCentavos
      ? Math.round((budgetCentavos - snap.thisMonthExpenseCentavos) / daysRemainingInMonth)
      : 0;

  const spentPct =
    snap.totalIncomeCentavos > 0
      ? Math.min(100, Math.round((snap.totalExpenseCentavos / snap.totalIncomeCentavos) * 100))
      : snap.totalExpenseCentavos > 0
        ? 100
        : 0;

  const weatherBadge = useMemo(() => {
    if (snap.totalIncomeCentavos === 0 && snap.totalExpenseCentavos === 0) {
      return { icon: '☁️', label: 'Calm Sky' };
    }
    if (snap.netCashflowCentavos < 0) {
      return { icon: '🌧️', label: 'Rainy Outflow' };
    }
    if (snap.savingsRatePercent >= 50) {
      return { icon: '☀️', label: 'Sunny Surplus' };
    }
    return { icon: '🌤️', label: 'Gentle Breeze' };
  }, [snap.totalIncomeCentavos, snap.totalExpenseCentavos, snap.netCashflowCentavos, snap.savingsRatePercent]);

  const weatherHeadline = useMemo(() => {
    if (snap.totalIncomeCentavos === 0 && snap.totalExpenseCentavos === 0) {
      return 'Quiet meadow — ready for your first entry';
    }
    if (snap.netCashflowCentavos < 0) {
      return 'Gentle rain — spending exceeded income';
    }
    if (snap.savingsRatePercent >= 50) {
      return 'Lush harvest across your meadow';
    }
    return 'Steady stream — staying comfortably balanced';
  }, [snap.totalIncomeCentavos, snap.totalExpenseCentavos, snap.netCashflowCentavos, snap.savingsRatePercent]);

  const fixedPlusEveryday = snap.recurringExpenseCentavos + snap.discretionaryExpenseCentavos;
  const fixedSharePct =
    fixedPlusEveryday > 0
      ? Math.round((snap.recurringExpenseCentavos / fixedPlusEveryday) * 100)
      : 0;
  const everydaySharePct = fixedPlusEveryday > 0 ? 100 - fixedSharePct : 0;

  const completedGoalsCount = useMemo(
    () => uiState.goals.filter((g) => g.isCompleted).length,
    [uiState.goals],
  );

  return (
    <div className="space-y-4">
      <SectionHeading
        title={isLanternNight ? 'Lantern Insights' : 'Meadow Insights'}
        subtitle="Your money weather, habits & balance"
      />

      {/* Hero Summary Card with Ghibli Atmosphere */}
      <section className="rounded-[28px] overflow-hidden bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 shadow-[0_6px_24px_-10px_rgba(34,44,34,0.1)]">
        <div className="relative h-28 sm:h-32 w-full overflow-hidden">
          <img
            src="/images/img_insights_banner.jpg"
            alt="Cozy wooden cottage window looking out onto sunlit meadow hills"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--surface-card)] via-[var(--surface-card)]/70 to-transparent" />
          <span
            className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm border ${
              isLanternNight
                ? 'bg-[#2C2416]/85 border-[#5A4828]/70 text-[#FFE8A3]'
                : 'bg-[#FFF5D6]/92 border-[#EAD89C] text-[#5B4414]'
            }`}
          >
            <span>{weatherBadge.icon}</span>
            <span>{weatherBadge.label}</span>
          </span>
        </div>

        <div className="px-4 sm:px-5 pb-5 -mt-4 relative space-y-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <GhibliSpiritMascot isLanternNight={isLanternNight} mood={pokoMood} size={44} />
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--primary)]">{periodHeadline}</div>
              <div className="text-sm font-semibold text-[var(--ink)] mt-0.5 leading-snug">
                {weatherHeadline}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div
              className={`rounded-2xl px-3 py-2.5 ${
                isLanternNight
                  ? 'bg-[#233728]/80 border border-[#37583F]/60'
                  : 'bg-[#E3F3DF] border border-[#C7E4C0]/80'
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--muted-ink)]">Money In</div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {CurrencyFormatter.formatPesoCompact(snap.totalIncomeCentavos)}
              </div>
            </div>

            <div
              className={`rounded-2xl px-3 py-2.5 ${
                isLanternNight
                  ? 'bg-[#3A2527]/80 border border-[#5B393C]/60'
                  : 'bg-[#FBE6E5] border border-[#F2CBC8]/80'
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--muted-ink)]">Money Out</div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {CurrencyFormatter.formatPesoCompact(snap.totalExpenseCentavos)}
              </div>
            </div>

            <div
              className={`rounded-2xl px-3 py-2.5 ${
                isLanternNight
                  ? 'bg-[#1D303C]/80 border border-[#304E61]/60'
                  : 'bg-[#E1F3FA] border border-[#C5E5F2]/80'
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--muted-ink)]">Kept Safe</div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {snap.savingsRatePercent}%
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--surface-warm)]/75 border border-[var(--outline-variant)]/50 px-3.5 py-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--muted-ink)]">Left Over (Saved)</span>
              <span
                className={`text-sm font-bold tabular-nums ${
                  snap.netCashflowCentavos >= 0 ? 'text-[var(--primary)]' : 'text-[var(--error)]'
                }`}
              >
                {CurrencyFormatter.formatPeso(snap.netCashflowCentavos, true)}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--surface-card)] overflow-hidden flex">
              {spentPct > 0 && (
                <div
                  className="h-full bg-[var(--error)]/80 transition-all duration-500"
                  style={{ width: `${spentPct}%` }}
                />
              )}
              {snap.savingsRatePercent > 0 && (
                <div
                  className="h-full bg-[var(--primary)] transition-all duration-500"
                  style={{ width: `${Math.max(0, 100 - spentPct)}%` }}
                />
              )}
            </div>
            <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--muted-ink)] tabular-nums">
              <span>{spentPct}% spent</span>
              <span className="text-[var(--primary)]">{snap.savingsRatePercent}% kept</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Chips: Period */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {(Object.keys(ANALYTICS_PERIOD_LABELS) as AnalyticsPeriod[]).map((p) => {
          const label = p === 'CURRENT_PAY_CYCLE' ? 'Last 15 Days' : ANALYTICS_PERIOD_LABELS[p];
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
                  ? 'bg-[var(--secondary-container)] border-[var(--secondary)] text-[var(--on-secondary-container)]'
                  : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Monthly Spending Guide Card */}
      <section className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 p-4 space-y-3">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] flex items-center justify-center shrink-0">
              <Sparkles size={17} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display text-base font-medium text-[var(--ink)]">
                  Monthly Spending Guide
                </h3>
                {budgetCentavos > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      budgetRatio > 1
                        ? 'bg-[var(--error-container)] text-[var(--on-error-container)]'
                        : budgetRatio > 0.8
                          ? 'bg-[var(--tertiary-container)] text-[var(--on-tertiary-container)]'
                          : 'bg-[var(--primary-container)] text-[var(--on-primary-container)]'
                    }`}
                  >
                    {budgetRatio > 1 ? 'Over Guide' : budgetRatio > 0.8 ? 'Close' : 'On Track'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--muted-ink)] tabular-nums mt-0.5 leading-snug">
                {budgetCentavos > 0
                  ? `${CurrencyFormatter.formatPeso(snap.thisMonthExpenseCentavos)} spent of ${CurrencyFormatter.formatPeso(budgetCentavos)} this month`
                  : 'Tap a preset to track your daily safe allowance'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBudgetDialog(true)}
            className="h-8 px-2.5 rounded-full text-xs font-bold text-[var(--primary)] flex items-center gap-1 cursor-pointer shrink-0 hover:bg-[var(--primary-container)]/40 transition"
          >
            <Pencil size={12} />
            <span>{budgetCentavos > 0 ? 'Edit' : 'Custom'}</span>
          </button>
        </div>

        {/* Quick Preset Chips */}
        <div className="flex flex-wrap gap-2">
          {[
            { label: '₱3k', centavos: 300_000 },
            { label: '₱5k', centavos: 500_000 },
            { label: '₱10k', centavos: 1_000_000 },
            { label: '₱20k', centavos: 2_000_000 },
          ].map((preset) => {
            const active = budgetCentavos === preset.centavos;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSetMonthlyBudget(preset.centavos)}
                className={`h-8 px-3.5 rounded-full text-xs font-bold border cursor-pointer transition tabular-nums ${
                  active
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--ink)] hover:border-[var(--primary)]/50'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {budgetCentavos > 0 && (
          <div className="space-y-1.5 pt-0.5">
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
            <div className="flex flex-wrap justify-between gap-2 text-[11px] font-semibold text-[var(--muted-ink)] tabular-nums">
              <span>{Math.round((snap.thisMonthExpenseCentavos / budgetCentavos) * 100)}% used</span>
              <span>
                {budgetCentavos >= snap.thisMonthExpenseCentavos
                  ? `${CurrencyFormatter.formatPesoCompact(budgetCentavos - snap.thisMonthExpenseCentavos)} left • ~${CurrencyFormatter.formatPesoCompact(dailyRemainingGuideCentavos)}/day`
                  : `${CurrencyFormatter.formatPesoCompact(snap.thisMonthExpenseCentavos - budgetCentavos)} over guide`}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Where Your Money Went Donut + Category Bars */}
      <section className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-medium text-[var(--ink)]">
              Where Your Money Went
            </h3>
            <p className="text-[11px] text-[var(--muted-ink)]">
              Tap any ring slice or row to highlight
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedSliceIndex !== null && (
              <button
                type="button"
                onClick={() => setSelectedSliceIndex(null)}
                className="rounded-full bg-[var(--surface-warm)] border border-[var(--outline-variant)] px-2.5 py-1 text-[10px] font-bold text-[var(--muted-ink)] cursor-pointer"
              >
                Reset
              </button>
            )}
            {snap.topCategory && (
              <span className="rounded-full bg-[var(--primary-container)]/75 text-[var(--on-primary-container)] px-2.5 py-1 text-[11px] font-bold">
                Top: {snap.topCategory.categoryName}
              </span>
            )}
          </div>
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

      {/* Fixed vs Everyday + Pace & Peak + Garden Nurtured */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-medium text-[var(--ink)]">
              Fixed vs Everyday
            </h3>
            {fixedPlusEveryday > 0 && (
              <span className="text-[11px] font-bold text-[var(--muted-ink)] tabular-nums">
                {fixedSharePct}% / {everydaySharePct}%
              </span>
            )}
          </div>

          {/* Visual Proportion Bar */}
          <div className="w-full h-2.5 rounded-full bg-[var(--surface-warm)] overflow-hidden flex">
            {fixedPlusEveryday > 0 && (
              <>
                <div
                  className="h-full bg-[var(--secondary)] transition-all duration-500"
                  style={{ width: `${fixedSharePct}%` }}
                />
                <div
                  className="h-full bg-[var(--primary)] transition-all duration-500"
                  style={{ width: `${everydaySharePct}%` }}
                />
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs items-center">
              <span className="inline-flex items-center gap-1.5 text-[var(--muted-ink)]">
                <span className="w-2 h-2 rounded-full bg-[var(--secondary)]" />
                Recurring Bills
              </span>
              <span className="font-bold text-[var(--ink)] tabular-nums">
                {CurrencyFormatter.formatPeso(snap.recurringExpenseCentavos)}
              </span>
            </div>
            <div className="flex justify-between text-xs items-center">
              <span className="inline-flex items-center gap-1.5 text-[var(--muted-ink)]">
                <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
                Everyday Spend
              </span>
              <span className="font-bold text-[var(--ink)] tabular-nums">
                {CurrencyFormatter.formatPeso(snap.discretionaryExpenseCentavos)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 p-4 space-y-3">
          <h3 className="font-display text-base font-medium text-[var(--ink)]">Pace &amp; Garden</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-[var(--muted-ink)]">
                <Flame size={13} className="text-[var(--tertiary)]" />
                Daily Pace
              </span>
              <span className="font-bold text-[var(--ink)] tabular-nums">
                {CurrencyFormatter.formatPeso(snap.dailyBurnRateCentavos)}/day
              </span>
            </div>
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="inline-flex items-center gap-1.5 text-[var(--muted-ink)] shrink-0">
                <ReceiptText size={13} className="text-[var(--error)]" />
                Biggest Expense
              </span>
              <span className="font-bold text-[var(--ink)] tabular-nums truncate">
                {snap.biggestExpenseAmountCentavos > 0
                  ? `${CurrencyFormatter.formatPesoCompact(snap.biggestExpenseAmountCentavos)}${
                      snap.biggestExpenseLabel ? ` (${snap.biggestExpenseLabel})` : ''
                    }`
                  : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="inline-flex items-center gap-1.5 text-[var(--muted-ink)] shrink-0">
                <Sprout size={13} className="text-[var(--primary)]" />
                Garden Nurtured
              </span>
              <span className="font-bold text-[var(--primary)] tabular-nums truncate">
                {CurrencyFormatter.formatPesoCompact(snap.totalGoalSavedCentavos)}
                {completedGoalsCount > 0 ? ` • ${completedGoalsCount} bloomed` : ''}
              </span>
            </div>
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
