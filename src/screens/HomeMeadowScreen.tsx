import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Filter,
  Leaf,
  Plus,
  Search,
  SkipForward,
  Wallet,
  X,
} from 'lucide-react';
import {
  BankCard,
  Category,
  LedgerTransaction,
  RecurringRule,
  SavingsGoal,
  TRANSACTION_TYPE_LABELS,
  TransactionType,
  toPastelSwatch,
} from '../types/models';
import { BudgetUiState } from '../state/useBudgetStore';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import {
  AnimatedPesoText,
  GhibliSpiritMascot,
  MeadowFloatingMotes,
  SectionHeading,
  SpiritWhisperBanner,
  SproutProgressRing,
} from '../components/GhibliMotion';
import { TransactionRowCard } from '../components/TransactionRowCard';

export const HomeMeadowScreen: React.FC<{
  uiState: BudgetUiState;
  isLanternNight: boolean;
  onAddIncomeClick: () => void;
  onAddExpenseClick: () => void;
  onTransferClick: () => void;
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

  const groupedTransactions = useMemo(() => {
    const groups: { dayLabel: string; items: LedgerTransaction[] }[] = [];
    const byDay = new Map<string, LedgerTransaction[]>();
    uiState.filteredTransactions.forEach((tx) => {
      const label = PayCycleCalculator.formatDayGroupHeader(tx.timestampMillis);
      const list = byDay.get(label);
      if (list) list.push(tx);
      else byDay.set(label, [tx]);
    });
    byDay.forEach((items, dayLabel) => groups.push({ dayLabel, items }));
    return groups;
  }, [uiState.filteredTransactions]);

  const moment = PayCycleCalculator.currentDayMoment();
  const whispers = useMemo(() => {
    const list: string[] = [
      isLanternNight ? moment.lanternWhisper : moment.meadowWhisper,
    ];
    if (uiState.transactions.length === 0) {
      list.push('Tap + Add or - Spend to plant your first meadow entry.');
    } else if (uiState.safeToSpendCentavos > 0) {
      list.push(
        `You have ${CurrencyFormatter.formatPesoCompact(uiState.safeToSpendCentavos)} comfortably safe to spend.`,
      );
    }
    if (uiState.pendingConfirmationRules.length > 0) {
      list.push(
        `${uiState.pendingConfirmationRules.length} scheduled item(s) are waiting for your gentle okay below.`,
      );
    }
    if (uiState.payCycleConfig.showPaydayCountdown) {
      list.push(
        uiState.payCycleWindow.daysUntilNextPayday === 0
          ? `Happy payday! ${uiState.payCycleWindow.nextPaydayLabel} has arrived.`
          : `${uiState.payCycleWindow.daysUntilNextPayday} calm days until ${uiState.payCycleWindow.nextPaydayLabel}.`,
      );
    }
    const activeGoal = uiState.goals.find((g) => !g.isCompleted);
    if (activeGoal) {
      const pct = Math.round(
        (activeGoal.currentSavedCentavos / Math.max(1, activeGoal.targetAmountCentavos)) * 100,
      );
      list.push(`“${activeGoal.name}” is ${pct}% blossomed — every peso helps.`);
    }
    return list;
  }, [
    isLanternNight,
    moment,
    uiState.transactions.length,
    uiState.safeToSpendCentavos,
    uiState.pendingConfirmationRules.length,
    uiState.payCycleConfig.showPaydayCountdown,
    uiState.payCycleWindow,
    uiState.goals,
  ]);

  const hasActiveFilters =
    uiState.ledgerFilter.searchQuery.trim() !== '' ||
    uiState.ledgerFilter.selectedType !== null ||
    uiState.ledgerFilter.selectedCardId !== null;

  return (
    <div className="space-y-5">
      {/* Hero Balance Card */}
      <section className="rounded-[28px] overflow-hidden bg-[var(--surface-card)] border border-[var(--outline-variant)] shadow-sm">
        <div className="relative h-28 w-full overflow-hidden">
          <img
            src={isLanternNight ? '/images/img_lantern_banner.jpg' : '/images/img_meadow_banner.jpg'}
            alt="Komorebi balance banner"
            className="w-full h-full object-cover transition-opacity duration-500"
            referrerPolicy="no-referrer"
          />
          <MeadowFloatingMotes isLanternNight={isLanternNight} className="opacity-70" />
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[var(--surface-card)] via-[var(--surface-card)]/50 to-transparent" />
        </div>

        <div className="px-5 pb-5 pt-1 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--muted-ink)]">Total Balance</span>
            <span className="text-[11px] text-[var(--muted-ink)] tabular-nums">
              Cash {CurrencyFormatter.formatPesoCompact(uiState.cashBalanceCentavos)} • Cards{' '}
              {CurrencyFormatter.formatPesoCompact(uiState.bankCardsBalanceCentavos)}
            </span>
          </div>

          <AnimatedPesoText
            targetCentavos={uiState.totalLiquidBalanceCentavos}
            className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] block"
          />

          <div
            className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between ${
              isLanternNight
                ? 'bg-[#2B3D2E]/80 border border-[#3E5C43]/60'
                : 'bg-[#E2F4DF] border border-[#C6E4C1]'
            }`}
          >
            <span className="text-xs font-semibold text-[var(--ink)]/85">Safe to Spend</span>
            <span className="text-sm font-bold tabular-nums text-[var(--ink)]">
              {CurrencyFormatter.formatPeso(uiState.safeToSpendCentavos)}
            </span>
          </div>
        </div>
      </section>

      {/* Quick Action Row */}
      <section className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={onAddExpenseClick}
          className="h-12 rounded-full bg-[var(--error-container)] text-[var(--on-error-container)] border border-[var(--error)]/30 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:brightness-95 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
        >
          <ArrowUpRight size={17} />
          <span>Spend</span>
        </button>

        <button
          type="button"
          onClick={onAddIncomeClick}
          className="h-12 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] border border-[var(--primary)]/35 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:brightness-95 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
        >
          <ArrowDownLeft size={17} />
          <span>Add</span>
        </button>

        <button
          type="button"
          onClick={onTransferClick}
          className="h-12 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] border border-[var(--secondary)]/30 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:brightness-95 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
        >
          <ArrowLeftRight size={17} />
          <span>Move</span>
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
                  Post
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Savings Goals Strip */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <SectionHeading
            title="Savings Garden"
            subtitle={
              uiState.goals.length > 0
                ? 'Tap a sprout jar to save or withdraw'
                : 'Plant a savings goal to track progress'
            }
          />
          <button
            type="button"
            onClick={onAddGoalClick}
            className="h-9 px-3 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 hover:brightness-95"
          >
            <Plus size={14} />
            Plant Goal
          </button>
        </div>

        {uiState.goals.length > 0 && (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {uiState.goals.map((goal) => {
              const sw = toPastelSwatch(goal.pastelColorKey);
              const pct =
                goal.targetAmountCentavos > 0
                  ? goal.currentSavedCentavos / goal.targetAmountCentavos
                  : 0;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => onGoalClick(goal)}
                  className="shrink-0 w-44 rounded-[22px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 p-3.5 text-left flex items-center gap-3 hover:border-[var(--primary)] transition cursor-pointer"
                >
                  <SproutProgressRing
                    progress={pct}
                    ringColor={sw.chartFill}
                    trackColor="var(--surface-warm)"
                    iconTint={sw.chartFill}
                    size={46}
                    strokeWidth={5}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--ink)] truncate">
                      {goal.name}
                    </div>
                    <div className="text-[11px] font-bold text-[var(--primary)] tabular-nums mt-0.5">
                      {CurrencyFormatter.formatPesoCompact(goal.currentSavedCentavos)}
                    </div>
                    <div className="text-[10px] text-[var(--muted-ink)] tabular-nums">
                      of {CurrencyFormatter.formatPesoCompact(goal.targetAmountCentavos)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Activity & Search/Filter */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <SectionHeading
            title="Recent Activity"
            subtitle={
              hasActiveFilters
                ? `${uiState.filteredTransactions.length} matching entries`
                : 'Tap any entry to edit or remove'
            }
          />
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`h-9 px-3 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
              showFilters || hasActiveFilters
                ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--ink)]'
            }`}
          >
            <Filter size={13} />
            <span>Filter</span>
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
                      isLanternNight={isLanternNight}
                      onClick={() => onTransactionClick(tx)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
