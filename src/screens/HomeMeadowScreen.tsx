import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  Check,
  Leaf,
  Minus,
  Plus,
  ReceiptText,
  Search,
  SkipForward,
  Wallet,
  X,
} from 'lucide-react';
import {
  BankCard,
  Category,
  LedgerTransaction,
  PLANT_TYPE_LABELS,
  RecurringRule,
  SavingsGoal,
  TRANSACTION_TYPE_LABELS,
  TransactionType,
  toPastelSwatch,
} from '../types/models';
import { BudgetUiState } from '../state/useBudgetStore';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { IconBadgeGlyph } from '../components/IconResolver';
import {
  AnimatedPesoText,
  GhibliSpiritMascot,
  MeadowFloatingMotes,
  PlantPotIllustration,
  SectionHeading,
  SpiritWhisperBanner,
  getPlantGrowthStage,
} from '../components/GhibliMotion';
import { TransactionRowCard } from '../components/TransactionRowCard';

export const HomeMeadowScreen: React.FC<{
  uiState: BudgetUiState;
  isLanternNight: boolean;
  onAddIncomeClick: () => void;
  onAddExpenseClick: () => void;
  onTransferClick: () => void;
  onNavigateToBills: () => void;
  onGoalClick: (goal: SavingsGoal) => void;
  onAddGoalClick: () => void;
  onTransactionClick: (tx: LedgerTransaction) => void;
  onConfirmPendingRule: (ruleId: number) => void;
  onSkipPendingRule: (ruleId: number) => void;
  onSearchChange: (q: string) => void;
  onTypeFilterChange: (type: TransactionType | null) => void;
  onCardFilterChange: (cardId: number | null) => void;
  onClearFilters: () => void;
  onOpenPayCycleSettings: () => void;
  onNavigateToWallets: () => void;
}> = ({
  uiState,
  isLanternNight,
  onAddIncomeClick,
  onAddExpenseClick,
  onTransferClick,
  onNavigateToBills,
  onGoalClick,
  onAddGoalClick,
  onTransactionClick,
  onConfirmPendingRule,
  onSkipPendingRule,
  onSearchChange,
  onTypeFilterChange,
  onCardFilterChange,
  onClearFilters,
  onOpenPayCycleSettings: _onOpenPayCycleSettings,
  onNavigateToWallets,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [activityWindow, setActivityWindow] = useState<'RECENT' | 'DAYS_7' | 'DAYS_30' | 'ALL'>(
    'RECENT',
  );

  const categoryMap = useMemo(() => {
    const map = new Map<number, Category>();
    uiState.categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [uiState.categories]);

  const cardMap = useMemo(() => {
    const map = new Map<number, BankCard>();
    uiState.cards.forEach((c) => map.set(c.id, c));
    return map;
  }, [uiState.cards]);

  const goalMap = useMemo(() => {
    const map = new Map<number, SavingsGoal>();
    uiState.goals.forEach((g) => map.set(g.id, g));
    return map;
  }, [uiState.goals]);

  const ruleMap = useMemo(() => {
    const map = new Map<number, RecurringRule>();
    uiState.recurringRules.forEach((r) => map.set(r.id, r));
    return map;
  }, [uiState.recurringRules]);

  const activeGardenGoals = useMemo(
    () =>
      uiState.goals.filter(
        (g) => !(g.isCompleted || g.isHarvested || g.currentSavedCentavos >= g.targetAmountCentavos),
      ),
    [uiState.goals],
  );

  const upcomingBillsSoon = useMemo(() => {
    const todayStart = PayCycleCalculator.startOfDay(Date.now());
    const pendingIds = new Set(uiState.pendingConfirmationRules.map((r) => r.id));
    return uiState.recurringRules
      .filter((r) => {
        if (!r.isActive || r.type !== 'EXPENSE' || pendingIds.has(r.id)) return false;
        const daysUntil = Math.ceil((r.nextDueDateMillis - todayStart) / 86_400_000);
        return daysUntil <= 7;
      })
      .sort((a, b) => a.nextDueDateMillis - b.nextDueDateMillis)
      .map((rule) => {
        const daysUntil = Math.ceil((rule.nextDueDateMillis - todayStart) / 86_400_000);
        const badgeLabel =
          daysUntil < 0
            ? 'Overdue'
            : daysUntil === 0
              ? 'Due Today'
              : daysUntil === 1
                ? 'Tomorrow'
                : `In ${daysUntil}d`;
        return { rule, daysUntil, badgeLabel };
      });
  }, [uiState.recurringRules, uiState.pendingConfirmationRules]);

  const hasActiveFilters =
    uiState.ledgerFilter.searchQuery.trim() !== '' ||
    uiState.ledgerFilter.selectedType !== null ||
    uiState.ledgerFilter.selectedCardId !== null;

  const {
    visibleTransactions,
    effectiveWindowLabel,
    nextWindowStep,
    hasMoreOlderLogs,
  } = useMemo(() => {
    const all = uiState.filteredTransactions;
    if (hasActiveFilters) {
      return {
        visibleTransactions: all,
        effectiveWindowLabel: 'Filtered',
        nextWindowStep: null as 'DAYS_7' | 'DAYS_30' | 'ALL' | null,
        hasMoreOlderLogs: false,
      };
    }

    const todayStart = PayCycleCalculator.startOfDay(Date.now());
    const yesterdayStart = PayCycleCalculator.startOfDay(todayStart - 86_400_000);
    const sevenDaysStart = PayCycleCalculator.startOfDay(todayStart - 6 * 86_400_000);
    const thirtyDaysStart = PayCycleCalculator.startOfDay(todayStart - 29 * 86_400_000);

    const hasTodayOrYesterday = all.some((tx) => tx.timestampMillis >= yesterdayStart);
    const resolvedWindow =
      activityWindow === 'RECENT' && !hasTodayOrYesterday ? 'DAYS_7' : activityWindow;

    const recentSlice = all.filter((tx) => tx.timestampMillis >= yesterdayStart);
    const days7Slice = all.filter((tx) => tx.timestampMillis >= sevenDaysStart);
    const days30Slice = all.filter((tx) => tx.timestampMillis >= thirtyDaysStart);

    const slice =
      resolvedWindow === 'RECENT'
        ? recentSlice
        : resolvedWindow === 'DAYS_7'
          ? days7Slice
          : resolvedWindow === 'DAYS_30'
            ? days30Slice
            : all;

    const label =
      resolvedWindow === 'RECENT'
        ? 'Today & Yesterday'
        : resolvedWindow === 'DAYS_7'
          ? 'Past 7 Days'
          : resolvedWindow === 'DAYS_30'
            ? 'Past 30 Days'
            : 'All Logs';

    let nextStep: 'DAYS_7' | 'DAYS_30' | 'ALL' | null = null;
    if (slice.length < all.length) {
      if (resolvedWindow === 'RECENT') {
        nextStep =
          days7Slice.length > slice.length
            ? 'DAYS_7'
            : days30Slice.length > slice.length
              ? 'DAYS_30'
              : 'ALL';
      } else if (resolvedWindow === 'DAYS_7') {
        nextStep = days30Slice.length > slice.length ? 'DAYS_30' : 'ALL';
      } else if (resolvedWindow === 'DAYS_30') {
        nextStep = 'ALL';
      }
    }

    return {
      visibleTransactions: slice,
      effectiveWindowLabel: label,
      nextWindowStep: nextStep,
      hasMoreOlderLogs: slice.length < all.length,
    };
  }, [uiState.filteredTransactions, hasActiveFilters, activityWindow]);

  useEffect(() => {
    if (typeof window === 'undefined' || hasActiveFilters) return;
    let lastExpandAt = 0;

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      if (scrollTop <= 80) {
        setActivityWindow((cur) => (cur === 'RECENT' ? cur : 'RECENT'));
        return;
      }

      const now = Date.now();
      if (now - lastExpandAt < 250) return;

      const docHeight = document.documentElement.scrollHeight;
      const nearBottom = window.innerHeight + scrollTop >= docHeight - 140;
      if (nearBottom && nextWindowStep) {
        lastExpandAt = now;
        setActivityWindow(nextWindowStep);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasActiveFilters, nextWindowStep]);

  const groupedTransactions = useMemo(() => {
    const groups: { dayLabel: string; items: LedgerTransaction[] }[] = [];
    const byDay = new Map<string, LedgerTransaction[]>();
    visibleTransactions.forEach((tx) => {
      const label = PayCycleCalculator.formatDayGroupHeader(tx.timestampMillis);
      const list = byDay.get(label);
      if (list) list.push(tx);
      else byDay.set(label, [tx]);
    });
    byDay.forEach((items, dayLabel) => groups.push({ dayLabel, items }));
    return groups;
  }, [visibleTransactions]);

  const moment = PayCycleCalculator.currentDayMoment();
  const whispers = useMemo(() => {
    const list: string[] = [];

    if (uiState.pendingConfirmationRules.length > 0) {
      list.push(
        `${uiState.pendingConfirmationRules.length} scheduled bill(s) are waiting for your gentle okay below.`,
      );
    }

    if (uiState.transactions.length === 0) {
      list.push('Tap + Add or - Spend to plant your first meadow entry.');
    }

    // Spending today & this month
    if (uiState.spentTodayCentavos === 0 && uiState.transactions.length > 0) {
      list.push('Zero spending logged today — a quiet no-spend day in the meadow.');
    } else if (uiState.spentTodayCentavos > 0) {
      list.push(
        `You've spent ${CurrencyFormatter.formatPesoCompact(uiState.spentTodayCentavos)} today (${CurrencyFormatter.formatPesoCompact(uiState.thisMonthExpenseCentavos)} this month).`,
      );
    }

    // Upcoming active bill
    const nextBill = [...uiState.recurringRules]
      .filter((r) => r.isActive && r.type === 'EXPENSE')
      .sort((a, b) => a.nextDueDateMillis - b.nextDueDateMillis)[0];
    if (nextBill) {
      const todayStart = PayCycleCalculator.startOfDay(Date.now());
      const daysUntil = Math.ceil((nextBill.nextDueDateMillis - todayStart) / 86_400_000);
      if (daysUntil <= 0) {
        list.push(
          `“${nextBill.title}” (${CurrencyFormatter.formatPesoCompact(nextBill.amountCentavos)}) is due today in Bills.`,
        );
      } else if (daysUntil <= 7) {
        list.push(
          `“${nextBill.title}” (${CurrencyFormatter.formatPesoCompact(nextBill.amountCentavos)}) is coming up in ${daysUntil} day${daysUntil === 1 ? '' : 's'}.`,
        );
      } else {
        list.push(
          `Next bill: “${nextBill.title}” (${CurrencyFormatter.formatPesoCompact(nextBill.amountCentavos)}) on ${PayCycleCalculator.formatShortDate(nextBill.nextDueDateMillis)}.`,
        );
      }
    }

    // Wallet & balance snapshot
    if (uiState.cards.length === 0) {
      list.push('Visit Wallets to set up your first cash pouch or bank card.');
    } else if (uiState.cashBalanceCentavos > 0 && uiState.bankCardsBalanceCentavos > 0) {
      list.push(
        `Your ${CurrencyFormatter.formatPesoCompact(uiState.totalLiquidBalanceCentavos)} is split across ${CurrencyFormatter.formatPesoCompact(uiState.cashBalanceCentavos)} cash and ${CurrencyFormatter.formatPesoCompact(uiState.bankCardsBalanceCentavos)} in cards.`,
      );
    } else if (uiState.safeToSpendCentavos > 0) {
      const topWallet = [...uiState.cards].sort((a, b) => b.balanceCentavos - a.balanceCentavos)[0];
      if (topWallet) {
        list.push(
          `${topWallet.name} currently holds ${CurrencyFormatter.formatPesoCompact(topWallet.balanceCentavos)}.`,
        );
      }
    }

    // Savings Garden progress
    const completedCount = uiState.goals.filter((g) => g.isCompleted).length;
    if (completedCount > 0) {
      list.push(
        `${completedCount} plant${completedCount === 1 ? ' has' : 's have'} reached full bloom in your Savings Garden!`,
      );
    }
    const activeGoal = uiState.goals.find((g) => !g.isCompleted);
    if (activeGoal) {
      const pct = Math.round(
        (activeGoal.currentSavedCentavos / Math.max(1, activeGoal.targetAmountCentavos)) * 100,
      );
      const remaining = Math.max(
        0,
        activeGoal.targetAmountCentavos - activeGoal.currentSavedCentavos,
      );
      if (pct >= 80) {
        list.push(
          `“${activeGoal.name}” is almost in full bloom (${pct}%) — just ${CurrencyFormatter.formatPesoCompact(remaining)} to go!`,
        );
      } else if (pct > 0) {
        list.push(
          `“${activeGoal.name}” is ${pct}% grown (${CurrencyFormatter.formatPesoCompact(remaining)} left to bloom).`,
        );
      } else {
        list.push(`“${activeGoal.name}” is waiting for its first drop of water in Goals.`);
      }
    } else if (uiState.goals.length === 0) {
      list.push('Plant a savings goal in Goals to watch it sprout as you save.');
    }

    // Top spending category & cashflow surplus
    const topCategory = uiState.analyticsSnapshot.categorySlices[0];
    if (topCategory) {
      list.push(
        `Most of your spending went to ${topCategory.categoryName} (${CurrencyFormatter.formatPesoCompact(topCategory.amountCentavos)} • ${Math.round(topCategory.sharePercent)}%).`,
      );
    }
    if (uiState.analyticsSnapshot.calmDaysInWeekCount >= 2) {
      list.push(
        `You've had ${uiState.analyticsSnapshot.calmDaysInWeekCount} calm low-spend days this week.`,
      );
    }
    if (uiState.currentCycleIncomeCentavos > uiState.currentCycleExpenseCentavos) {
      const surplus = uiState.currentCycleIncomeCentavos - uiState.currentCycleExpenseCentavos;
      list.push(
        `You've kept ${CurrencyFormatter.formatPesoCompact(surplus)} more than you spent this cycle.`,
      );
    }

    // Ambient Ghibli whisper + varied cozy reminder
    list.push(isLanternNight ? moment.lanternWhisper : moment.meadowWhisper);
    const cozyReflections = isLanternNight
      ? [
          'Evening lantern check-ins keep tomorrow morning light and worry-free.',
          'Even small coins saved tonight help your garden bloom by morning.',
        ]
      : [
          'Sunlight through quiet leaves — small mindful choices build calm seasons.',
          'Every peso tracked is a little seed of clarity for your week.',
        ];
    const reflectionIdx = (new Date().getDate() + uiState.transactions.length) % cozyReflections.length;
    list.push(cozyReflections[reflectionIdx]);

    return list;
  }, [
    isLanternNight,
    moment,
    uiState.transactions.length,
    uiState.spentTodayCentavos,
    uiState.thisMonthExpenseCentavos,
    uiState.recurringRules,
    uiState.cards,
    uiState.cashBalanceCentavos,
    uiState.bankCardsBalanceCentavos,
    uiState.totalLiquidBalanceCentavos,
    uiState.safeToSpendCentavos,
    uiState.pendingConfirmationRules.length,
    uiState.goals,
    uiState.analyticsSnapshot.categorySlices,
    uiState.analyticsSnapshot.calmDaysInWeekCount,
    uiState.currentCycleIncomeCentavos,
    uiState.currentCycleExpenseCentavos,
  ]);

  return (
    <div className="space-y-4">
      {/* Hero Balance Card */}
      <section className="rounded-[28px] overflow-hidden bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 shadow-[0_6px_24px_-10px_rgba(34,44,34,0.1)]">
        <div className="relative h-28 sm:h-32 w-full overflow-hidden">
          <img
            src={isLanternNight ? '/images/img_lantern_banner.jpg' : '/images/img_meadow_banner.jpg'}
            alt="Komorebi balance banner"
            className="w-full h-full object-cover transition-opacity duration-500"
            referrerPolicy="no-referrer"
          />
          <MeadowFloatingMotes isLanternNight={isLanternNight} className="opacity-65" />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[var(--surface-card)] via-[var(--surface-card)]/65 to-transparent" />
          <span
            className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm border ${
              isLanternNight
                ? 'bg-[#3A3528]/80 border-[#6F6652]/65 text-[#F6F1E3]'
                : 'bg-[#E3F4E1]/92 border-[#C2DFBE] text-[#223C24]'
            }`}
          >
            <Calendar size={12} />
            <span>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </span>
        </div>

        <div className="px-5 pb-5 pt-0.5 space-y-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--muted-ink)]">Total Balance</span>
            <span className="text-[11px] font-medium text-[var(--muted-ink)] tabular-nums">
              Cash {CurrencyFormatter.formatPesoCompact(uiState.cashBalanceCentavos)} • Cards{' '}
              {CurrencyFormatter.formatPesoCompact(uiState.bankCardsBalanceCentavos)}
            </span>
          </div>

          <AnimatedPesoText
            targetCentavos={uiState.totalLiquidBalanceCentavos}
            className="font-display text-[32px] sm:text-4xl font-semibold tracking-tight text-[var(--ink)] block leading-none"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <div
              className={`rounded-2xl px-3.5 py-2.5 ${
                isLanternNight
                  ? 'bg-[#253729]/85 border border-[#38533E]/65'
                  : 'bg-[#E9F6E5] border border-[#D4ECCE]/80'
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--muted-ink)]">Spent Today</div>
              <div className="text-sm font-bold tabular-nums text-[var(--ink)] mt-0.5">
                {CurrencyFormatter.formatPeso(uiState.spentTodayCentavos)}
              </div>
            </div>

            <div
              className={`rounded-2xl px-3.5 py-2.5 ${
                isLanternNight
                  ? 'bg-[#1D303C]/85 border border-[#2F4E62]/65'
                  : 'bg-[#E7F4FA] border border-[#CEE7F2]/80'
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--muted-ink)]">This Month</div>
              <div className="text-sm font-bold tabular-nums text-[var(--ink)] mt-0.5">
                {CurrencyFormatter.formatPeso(uiState.thisMonthExpenseCentavos)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Action Row */}
      <section className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 shadow-xs p-2.5 grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onAddIncomeClick}
          className={`rounded-2xl py-2.5 px-1 flex flex-col items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
            isLanternNight
              ? 'bg-[#223024]/55 hover:bg-[#293B2C]'
              : 'bg-[#F7FBF5]/75 hover:bg-[#EAF6E6]'
          }`}
        >
          <span className="w-10 h-10 rounded-full bg-[#3E6F49] dark:bg-[#609E6D] text-white flex items-center justify-center shadow-xs">
            <Plus size={18} strokeWidth={2.4} />
          </span>
          <span className="text-xs font-bold text-[var(--ink)]">Add</span>
        </button>

        <button
          type="button"
          onClick={onAddExpenseClick}
          className={`rounded-2xl py-2.5 px-1 flex flex-col items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
            isLanternNight
              ? 'bg-[#362226]/55 hover:bg-[#43292E]'
              : 'bg-[#FDF7F7]/75 hover:bg-[#FAE7E9]'
          }`}
        >
          <span className="w-10 h-10 rounded-full bg-[#BA555E] dark:bg-[#D97882] text-white flex items-center justify-center shadow-xs">
            <Minus size={18} strokeWidth={2.4} />
          </span>
          <span className="text-xs font-bold text-[var(--ink)]">Spend</span>
        </button>

        <button
          type="button"
          onClick={onTransferClick}
          className={`rounded-2xl py-2.5 px-1 flex flex-col items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
            isLanternNight
              ? 'bg-[#1D2D38]/55 hover:bg-[#243846]'
              : 'bg-[#F5FAFD]/75 hover:bg-[#E4F1FA]'
          }`}
        >
          <span className="w-10 h-10 rounded-full bg-[#2C6B8E] dark:bg-[#649FC2] text-white flex items-center justify-center shadow-xs">
            <ArrowLeftRight size={17} strokeWidth={2.2} />
          </span>
          <span className="text-xs font-bold text-[var(--ink)]">Transfer</span>
        </button>

        <button
          type="button"
          onClick={onNavigateToBills}
          className={`rounded-2xl py-2.5 px-1 flex flex-col items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
            isLanternNight
              ? 'bg-[#352A18]/55 hover:bg-[#43351E]'
              : 'bg-[#FEFBF3]/75 hover:bg-[#FCF1D6]'
          }`}
        >
          <span className="w-10 h-10 rounded-full bg-[#C1811B] dark:bg-[#E0A340] text-white flex items-center justify-center shadow-xs">
            <ReceiptText size={17} strokeWidth={2.2} />
          </span>
          <span className="text-xs font-bold text-[var(--ink)]">Bills</span>
        </button>
      </section>

      {/* Poko Spirit Whisper Banner */}
      {uiState.cards.length === 0 && (
        <button
          type="button"
          onClick={onNavigateToWallets}
          className="w-full rounded-2xl bg-[var(--primary-container)]/60 border border-[var(--primary)]/35 px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--primary-container)]/80 transition cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center shrink-0">
              <Wallet size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--ink)]">Add a wallet first</div>
              <div className="text-[11px] text-[var(--muted-ink)]">
                Tap here to add your bank card or e-wallet.
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-3 py-1 text-[11px] font-bold">
            Add Wallet
          </span>
        </button>
      )}

      <SpiritWhisperBanner isLanternNight={isLanternNight} whispers={whispers} />

      {/* Pending Recurring Confirmations */}
      {uiState.pendingConfirmationRules.length > 0 && (
        <section className="rounded-[22px] bg-[var(--tertiary-container)]/55 border border-[var(--tertiary)]/40 p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Leaf size={16} className="text-[var(--tertiary)]" />
            <h3 className="font-display text-base font-medium text-[var(--ink)]">
              Due Today ({uiState.pendingConfirmationRules.length})
            </h3>
          </div>
          {uiState.pendingConfirmationRules.map((rule: RecurringRule) => (
            <div
              key={rule.id}
              className="rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)]/60 p-3 flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--ink)] truncate">{rule.title}</div>
                <div className="text-xs text-[var(--muted-ink)] tabular-nums">
                  {rule.type === 'INCOME' ? '+' : '-'}
                  {CurrencyFormatter.formatPeso(rule.amountCentavos)} •{' '}
                  {cardMap.get(rule.cardId)?.name ?? 'Wallet'}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onSkipPendingRule(rule.id)}
                  className="h-9 px-2.5 rounded-xl bg-[var(--surface-warm)] text-xs font-bold text-[var(--muted-ink)] flex items-center gap-1 cursor-pointer"
                >
                  <SkipForward size={13} />
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => onConfirmPendingRule(rule.id)}
                  className="h-9 px-3 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Check size={13} />
                  {rule.type === 'EXPENSE' ? 'Pay' : 'Post'}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Upcoming Bills (Next 7 Days) */}
      {upcomingBillsSoon.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-1.5">
              <ReceiptText size={14} className="text-[var(--tertiary)] shrink-0" />
              <h3 className="font-display text-sm font-medium text-[var(--ink)]">
                Upcoming Bills
              </h3>
              <span className="text-[11px] text-[var(--muted-ink)]">• Next 7d</span>
            </div>
            <span className="rounded-full bg-[var(--tertiary-container)]/80 text-[var(--on-tertiary-container)] px-2 py-0.5 text-[10px] font-bold">
              {upcomingBillsSoon.length} due
            </span>
          </div>

          <div
            className={
              upcomingBillsSoon.length === 1
                ? 'space-y-2'
                : 'flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5'
            }
          >
            {upcomingBillsSoon.map(({ rule, daysUntil, badgeLabel }) => {
              const cat = rule.categoryId ? categoryMap.get(rule.categoryId) : undefined;
              const sw = toPastelSwatch(
                rule.pastelColorKey ?? cat?.pastelColorKey ?? 'BUTTERCREAM',
              );
              return (
                <div
                  key={rule.id}
                  className={`rounded-[22px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-4 py-3.5 flex items-center justify-between gap-3 shadow-xs ${
                    upcomingBillsSoon.length > 1 ? 'shrink-0 min-w-[275px] max-w-[315px]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border border-black/5"
                      style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
                    >
                      <IconBadgeGlyph iconKey={cat?.iconKey ?? 'UTILITIES'} size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[var(--ink)] truncate">
                          {rule.title}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            daysUntil <= 0
                              ? 'bg-[var(--error-container)] text-[var(--on-error-container)]'
                              : 'bg-[var(--tertiary-container)] text-[var(--on-tertiary-container)]'
                          }`}
                        >
                          {badgeLabel}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--muted-ink)] tabular-nums mt-0.5 truncate">
                        {rule.isVariableAmount && rule.amountCentavos === 0
                          ? 'Variable'
                          : CurrencyFormatter.formatPeso(rule.amountCentavos)}{' '}
                        • {PayCycleCalculator.formatShortDate(rule.nextDueDateMillis)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onConfirmPendingRule(rule.id)}
                    className="h-9 px-3.5 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 hover:brightness-95 active:scale-95 transition cursor-pointer"
                  >
                    <Wallet size={13} />
                    <span>Pay</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Savings Goals Card / Strip */}
      {uiState.goals.length === 0 ? (
        <section className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-3.5 py-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-14 h-14 rounded-2xl border border-[#DCE5D5] dark:border-[#374837] bg-gradient-to-b from-[#FAFDF7] to-[#EFF7E8] dark:from-[#232D22] dark:to-[#1D261D] flex items-center justify-center shrink-0">
            <PlantPotIllustration plantType="SUNFLOWER" progress={1} size={48} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-[var(--ink)] leading-snug">
              Plant a Savings Goal
            </div>
            <p className="text-[11px] text-[var(--muted-ink)] leading-snug mt-0.5">
              Grow a sunflower, sakura tree, lotus, or more as you save.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddGoalClick}
            className="h-9 px-3.5 rounded-[14px] bg-[#D7F0FB] dark:bg-[#213A4A] text-[#143345] dark:text-[#DDF1FA] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 hover:brightness-95 active:scale-95 transition whitespace-nowrap"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor">
              <path d="M12 4.5c1.5 2.1 2.1 4.1 1.6 6-.5 1.8-1.6 2.8-1.6 2.8s-1.1-1-1.6-2.8c-.5-1.9.1-3.9 1.6-6Zm-6.8 5.2c2.5-.1 4.4.8 5.4 2.4 1 1.5.9 3 .9 3s-1.5.3-3.1-.4c-1.7-.8-2.8-2.4-3.2-5Zm13.6 0c-.4 2.6-1.5 4.2-3.2 5-1.6.7-3.1.4-3.1.4s-.1-1.5.9-3c1-1.6 2.9-2.5 5.4-2.4ZM7.5 17.5c1.3 1.4 2.9 2 4.5 2s3.2-.6 4.5-2c-1.4-.3-2.9-.5-4.5-.5s-3.1.2-4.5.5Z" />
            </svg>
            <span>Plant</span>
          </button>
        </section>
      ) : (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <SectionHeading
              title="Savings Garden"
              subtitle="Monitor your growing savings goals"
            />
            <button
              type="button"
              onClick={() => onGoalClick(uiState.goals[0])}
              className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer shrink-0 py-1 px-1.5"
            >
              View Garden ›
            </button>
          </div>

          {activeGardenGoals.length === 0 ? (
            <div
              onClick={() => onGoalClick(uiState.goals[0])}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onGoalClick(uiState.goals[0]);
                }
              }}
              className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-3.5 py-3.5 flex items-center gap-3.5 shadow-xs hover:border-[var(--primary)] transition cursor-pointer"
            >
              <div className="w-14 h-14 rounded-2xl border border-[#DCE5D5] dark:border-[#374837] bg-gradient-to-b from-[#FAFDF7] to-[#EFF7E8] dark:from-[#232D22] dark:to-[#1D261D] flex items-center justify-center shrink-0">
                <PlantPotIllustration
                  plantType={uiState.goals[0]?.plantType ?? 'SUNFLOWER'}
                  progress={1}
                  size={48}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display text-base font-medium text-[var(--ink)] leading-snug">
                  Every Goal in Full Bloom
                </div>
                <p className="text-[11px] text-[var(--muted-ink)] leading-snug mt-0.5">
                  {uiState.goals.length} bloomed plant{uiState.goals.length === 1 ? '' : 's'} resting on your shelf
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddGoalClick();
                }}
                className="h-9 px-3.5 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 hover:brightness-95 active:scale-95 transition whitespace-nowrap"
              >
                <Plus size={14} />
                <span>Plant</span>
              </button>
            </div>
          ) : (
            <div
              className={
                activeGardenGoals.length === 1
                  ? 'space-y-3'
                  : 'flex gap-3 overflow-x-auto no-scrollbar pb-1'
              }
            >
              {activeGardenGoals.map((goal) => {
              const sw = toPastelSwatch(goal.pastelColorKey);
              const progress =
                goal.targetAmountCentavos > 0
                  ? goal.currentSavedCentavos / goal.targetAmountCentavos
                  : 0;
              const pct = Math.min(100, Math.round(progress * 100));
              const remaining = Math.max(0, goal.targetAmountCentavos - goal.currentSavedCentavos);
              const stageInfo = getPlantGrowthStage(progress);
              const rawPlantLabel = PLANT_TYPE_LABELS[goal.plantType ?? 'SUNFLOWER'];
              const plantShortLabel =
                goal.plantType === 'MAPLE'
                  ? 'Maple'
                  : goal.plantType === 'PINE'
                    ? 'Cedar'
                    : goal.plantType === 'BONSAI'
                      ? 'Bonsai'
                      : rawPlantLabel.split(' ')[0];

              return (
                <div
                  key={goal.id}
                  onClick={() => onGoalClick(goal)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onGoalClick(goal);
                    }
                  }}
                  className={`${
                    activeGardenGoals.length === 1 ? 'w-full' : 'shrink-0 w-[295px]'
                  } relative overflow-hidden rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 p-3.5 hover:border-[var(--primary)] transition cursor-pointer shadow-xs`}
                >
                  {/* Subtle pastel glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-25 dark:opacity-15"
                    style={{
                      background: `radial-gradient(circle, ${sw.gradientEnd}, transparent 72%)`,
                    }}
                  />

                  <div className="relative z-10 flex items-center gap-3.5">
                    {/* Sunlit Terrarium Plant Window */}
                    <div className="relative w-[76px] h-[84px] rounded-2xl border border-[var(--outline-variant)]/55 bg-gradient-to-b from-[#E9F5FA] via-[#F5FAEE] to-[#E4F0DF] dark:from-[#1B2B33] dark:via-[#222B23] dark:to-[#1C271E] flex flex-col items-center justify-center shrink-0 overflow-hidden shadow-inner">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-2.5 inset-x-0 h-6 rounded-t-[100%] bg-[#CFE4C6]/70 dark:bg-[#2B3D2D]/70"
                      />
                      <div className="relative z-10 -mt-1">
                        <PlantPotIllustration
                          plantType={goal.plantType ?? 'SUNFLOWER'}
                          progress={progress}
                          size={58}
                        />
                      </div>
                      <span className="relative z-10 text-[9px] font-bold text-[var(--muted-ink)] -mt-1">
                        {plantShortLabel}
                      </span>
                    </div>

                    {/* Goal Info & Progress */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-medium text-[var(--ink)] truncate">
                          {goal.name}
                        </span>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 tabular-nums"
                          style={{
                            backgroundColor: isLanternNight ? 'var(--primary-container)' : sw.pillBg,
                            color: isLanternNight ? 'var(--on-primary-container)' : sw.pillInk,
                          }}
                        >
                          {stageInfo.label} • {pct}%
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 tabular-nums">
                        <div>
                          <span className="text-xs font-bold text-[var(--primary)]">
                            {CurrencyFormatter.formatPesoCompact(goal.currentSavedCentavos)}
                          </span>{' '}
                          <span className="text-[11px] text-[var(--muted-ink)]">
                            / {CurrencyFormatter.formatPesoCompact(goal.targetAmountCentavos)}
                          </span>
                        </div>
                        {goal.monthlyTargetCentavos > 0 && (
                          <span className="text-[10px] font-semibold text-[var(--muted-ink)] shrink-0">
                            {CurrencyFormatter.formatPesoCompact(goal.monthlyTargetCentavos)}/mo
                          </span>
                        )}
                      </div>

                      {/* Growth Bar with Milestone Ticks */}
                      <div className="relative w-full h-2 rounded-full bg-[var(--surface-warm)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{
                            width: `${Math.max(pct > 0 ? 4 : 0, pct)}%`,
                            background: `linear-gradient(90deg, ${sw.gradientEnd}, ${sw.chartFill})`,
                          }}
                        />
                        {[10, 35, 65].map((tick) => (
                          <span
                            key={tick}
                            aria-hidden="true"
                            style={{ left: `${tick}%` }}
                            className="absolute inset-y-0 w-px bg-[var(--surface-card)]/65"
                          />
                        ))}
                      </div>

                      <div className="text-[10px] text-[var(--muted-ink)] tabular-nums truncate">
                        {remaining > 0
                          ? `${CurrencyFormatter.formatPesoCompact(remaining)} more to full bloom`
                          : 'In full bloom — goal reached!'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </section>
      )}

      {/* Recent Activity & Search/Filter */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-2">
          <SectionHeading
            title="Recent Activity"
            subtitle={
              hasActiveFilters
                ? `${uiState.filteredTransactions.length} matching entry(ies)`
                : `${visibleTransactions.length} of ${uiState.filteredTransactions.length} • ${effectiveWindowLabel}`
            }
          />
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Search and filter activity"
            className={`relative w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer transition shadow-xs ${
              showFilters || hasActiveFilters
                ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/80 text-[var(--ink)] hover:border-[var(--primary)]'
            }`}
          >
            <Search size={17} />
            {hasActiveFilters && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--primary)]" />
            )}
          </button>
        </div>

        {(showFilters || hasActiveFilters) && (
          <div className="rounded-[20px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-3 space-y-2.5">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-ink)]"
              />
              <input
                type="text"
                placeholder="Search note, category, or wallet..."
                value={uiState.ledgerFilter.searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-[var(--bg)] border border-[var(--outline-variant)] text-xs text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
              />
              {uiState.ledgerFilter.searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-ink)] cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  [null, 'All Types'],
                  ['EXPENSE', TRANSACTION_TYPE_LABELS.EXPENSE],
                  ['INCOME', TRANSACTION_TYPE_LABELS.INCOME],
                  ['TRANSFER', TRANSACTION_TYPE_LABELS.TRANSFER],
                  ['GOAL_CONTRIBUTION', TRANSACTION_TYPE_LABELS.GOAL_CONTRIBUTION],
                ] as [TransactionType | null, string][]
              ).map(([typeKey, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => onTypeFilterChange(typeKey)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    uiState.ledgerFilter.selectedType === typeKey
                      ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                      : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--muted-ink)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {uiState.cards.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => onCardFilterChange(null)}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    uiState.ledgerFilter.selectedCardId === null
                      ? 'bg-[var(--secondary-container)] border-[var(--secondary)] text-[var(--on-secondary-container)]'
                      : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--muted-ink)]'
                  }`}
                >
                  All Wallets
                </button>
                {uiState.cards.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onCardFilterChange(c.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                      uiState.ledgerFilter.selectedCardId === c.id
                        ? 'bg-[var(--secondary-container)] border-[var(--secondary)] text-[var(--on-secondary-container)]'
                        : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--muted-ink)]'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="text-xs font-bold text-[var(--primary)] cursor-pointer hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>
        )}

        {groupedTransactions.length === 0 ? (
          <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/70 p-6 flex flex-col items-center text-center gap-2.5">
            <GhibliSpiritMascot isLanternNight={isLanternNight} mood="CALM" size={56} />
            <div className="font-display text-base font-medium text-[var(--ink)]">
              {hasActiveFilters ? 'No matching entries' : 'A Quiet Meadow Ledger'}
            </div>
            <p className="text-xs text-[var(--muted-ink)] max-w-xs">
              {hasActiveFilters
                ? 'Try clearing your search or switching wallet filters.'
                : 'Log an income deposit, coffee expense, or card transfer above to see your day unfold here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedTransactions.map((group) => (
              <div key={group.dayLabel} className="space-y-2">
                <div className="text-xs font-bold text-[var(--muted-ink)] px-1">
                  {group.dayLabel}
                </div>
                <div className="space-y-2">
                  {group.items.map((tx) => (
                    <TransactionRowCard
                      key={tx.id}
                      transaction={tx}
                      category={tx.categoryId ? categoryMap.get(tx.categoryId) : undefined}
                      fromCard={cardMap.get(tx.cardId)}
                      toCard={tx.toCardId ? cardMap.get(tx.toCardId) : undefined}
                      goalName={tx.goalId ? goalMap.get(tx.goalId)?.name : undefined}
                      goal={tx.goalId ? goalMap.get(tx.goalId) : undefined}
                      recurringRule={tx.recurringRuleId ? ruleMap.get(tx.recurringRuleId) : undefined}
                      isLanternNight={isLanternNight}
                      onClick={() => onTransactionClick(tx)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {hasMoreOlderLogs && nextWindowStep && (
          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={() => setActivityWindow(nextWindowStep)}
              className="rounded-full bg-[var(--surface-warm)]/75 border border-[var(--outline-variant)]/70 px-4 py-1.5 text-[11px] font-bold text-[var(--muted-ink)] hover:text-[var(--ink)] hover:border-[var(--primary)]/50 transition cursor-pointer"
            >
              Scroll or tap for{' '}
              {nextWindowStep === 'DAYS_7'
                ? 'Past 7 Days'
                : nextWindowStep === 'DAYS_30'
                  ? 'Past 30 Days'
                  : 'All Older Logs'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
